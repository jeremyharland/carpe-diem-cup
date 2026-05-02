import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { players } from "@/db/schema";
import { getSession } from "@/lib/session";

const Body = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, "lowercase, hyphens only"),
  country: z.string().default("AUS"),
  handicap: z.coerce.number().default(0),
  bio: z.string().nullable().optional(),
  hometown: z.string().nullable().optional(),
  turnedPro: z.coerce.number().int().nullable().optional(),
  photoUrl: z.string().url().nullable().optional(),
});

async function requireAdmin() {
  const s = await getSession();
  if (!s) return { error: NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 }) };
  if ((s.user as { role?: string }).role !== "admin")
    return { error: NextResponse.json({ error: "FORBIDDEN" }, { status: 403 }) };
  return { session: s };
}

export async function GET() {
  const a = await requireAdmin();
  if (a.error) return a.error;
  const rows = await db.select().from(players).orderBy(players.lastName);
  return NextResponse.json({ players: rows });
}

export async function POST(req: Request) {
  const a = await requireAdmin();
  if (a.error) return a.error;
  const body = await req.json().catch(() => null);
  const parsed = Body.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "BAD_REQUEST", issues: parsed.error.issues }, { status: 400 });
  const [created] = await db.insert(players).values(parsed.data).returning();
  return NextResponse.json({ player: created }, { status: 201 });
}
