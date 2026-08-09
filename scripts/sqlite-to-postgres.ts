/**
 * One-off import of the local SQLite file into Postgres.
 *
 *   pnpm db:push            # create the Postgres tables first
 *   pnpm db:import-sqlite    # then copy the rows across
 *
 * Reads DB_FILE (default ./carpe-diem.db) and DATABASE_URL. Existing rows in
 * the target tables are deleted first, so the import is repeatable.
 */
import Database from "better-sqlite3";
import { Pool } from "pg";

const sqliteFile = process.env.DB_FILE ?? "./carpe-diem.db";
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set.");

/**
 * Insert order matters — parents before children, because the Postgres schema
 * enforces the foreign keys that SQLite only declared.
 *
 * `booleans` and `timestamps` name the columns needing a type change: SQLite
 * stores those as 0/1 and as epoch *seconds* (drizzle's `mode: "timestamp"`).
 */
const TABLES: {
  name: string;
  booleans?: string[];
  timestamps?: string[];
  /** Set when the table has a serial id whose sequence needs resetting. */
  serial?: boolean;
}[] = [
  { name: "user", booleans: ["email_verified"], timestamps: ["created_at", "updated_at"] },
  { name: "session", timestamps: ["expires_at", "created_at", "updated_at"] },
  {
    name: "account",
    timestamps: [
      "access_token_expires_at",
      "refresh_token_expires_at",
      "created_at",
      "updated_at",
    ],
  },
  { name: "verification", timestamps: ["expires_at", "created_at", "updated_at"] },
  { name: "venues", serial: true },
  { name: "courses", serial: true },
  { name: "holes", serial: true },
  { name: "scoring_types", serial: true },
  { name: "events", booleans: ["is_current"], timestamps: ["schedule_date"], serial: true },
  { name: "teams", serial: true },
  { name: "players", serial: true },
  { name: "rounds", booleans: ["is_practice"], timestamps: ["played_at"], serial: true },
  { name: "scores", booleans: ["fairway_hit", "gir_hit"], serial: true },
  { name: "event_results", serial: true },
];

function convert(
  row: Record<string, unknown>,
  booleans: string[],
  timestamps: string[],
) {
  const out: Record<string, unknown> = { ...row };
  for (const col of booleans) {
    if (out[col] !== null && out[col] !== undefined) out[col] = Boolean(out[col]);
  }
  for (const col of timestamps) {
    const v = out[col];
    if (typeof v === "number") out[col] = new Date(v * 1000);
    else if (v instanceof Date) out[col] = v;
  }
  return out;
}

async function main() {
  const sqlite = new Database(sqliteFile, { readonly: true });
  const pool = new Pool({
    connectionString,
    ssl: connectionString!.includes("sslmode=disable")
      ? false
      : { rejectUnauthorized: false },
  });
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Children first, so the deletes do not trip foreign keys.
    for (const t of [...TABLES].reverse()) {
      await client.query(`DELETE FROM "${t.name}"`);
    }

    for (const t of TABLES) {
      const exists = sqlite
        .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`)
        .get(t.name);
      if (!exists) {
        console.log(`- ${t.name}: not present in SQLite, skipped`);
        continue;
      }

      const rows = sqlite.prepare(`SELECT * FROM "${t.name}"`).all() as Record<
        string,
        unknown
      >[];
      if (rows.length === 0) {
        console.log(`- ${t.name}: 0 rows`);
        continue;
      }

      const columns = Object.keys(rows[0]);
      const quoted = columns.map((c) => `"${c}"`).join(", ");

      for (const raw of rows) {
        const row = convert(raw, t.booleans ?? [], t.timestamps ?? []);
        const values = columns.map((c) => row[c]);
        const placeholders = columns.map((_, i) => `$${i + 1}`).join(", ");
        await client.query(
          `INSERT INTO "${t.name}" (${quoted}) VALUES (${placeholders})`,
          values,
        );
      }
      console.log(`- ${t.name}: ${rows.length} rows`);

      // Explicit ids were inserted, so the sequence is still at 1 and the next
      // app-generated insert would collide.
      if (t.serial) {
        await client.query(
          `SELECT setval(pg_get_serial_sequence('"${t.name}"', 'id'),
                         COALESCE((SELECT MAX(id) FROM "${t.name}"), 1),
                         (SELECT MAX(id) IS NOT NULL FROM "${t.name}"))`,
        );
      }
    }

    await client.query("COMMIT");
    console.log("Import complete.");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
    await pool.end();
    sqlite.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
