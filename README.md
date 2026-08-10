# The Carpe Diem Cup

A parody replica of the Masters Tournament website — set in Australia, in the spirit of *seizing the day*. Built with TanStack Start, Tailwind, Drizzle (Postgres) and Better Auth.

> Not affiliated with Augusta National Golf Club. Strictly for fun.

## Quick start

```bash
pnpm install
cp .env.example .env    # set DATABASE_URL to any Postgres instance
pnpm db:push       # create tables
pnpm db:seed       # load sample players + 3 editions
pnpm dev
```

Visit http://localhost:3000.

A throwaway local database:

```bash
docker run -d --name carpe-pg -e POSTGRES_PASSWORD=test -e POSTGRES_DB=carpediem -p 5432:5432 postgres:17
# DATABASE_URL=postgresql://postgres:test@localhost:5432/carpediem?sslmode=disable
```

### Become an admin

1. Visit `/sign-up` and create a user (or sign in with Google).
2. Promote yourself:

```bash
PROMOTE_EMAIL="you@example.com" pnpm db:seed
```

(or `UPDATE "user" SET role='admin' WHERE email='you@example.com';` directly).

The `Admin` link appears in the nav once your account has the `admin` role. The session cookie is
cached for five minutes — sign out and back in if the link doesn't appear immediately.

### Google SSO

Optional. Create an OAuth client at
[Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials) with the
authorised redirect URI `http://localhost:3000/api/auth/callback/google`, then set:

```bash
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

The "Continue with Google" button only renders when both are present. Google accounts are linked to
an existing email/password account of the same address (Google verifies the address, so it is a
trusted provider).

## Stack

| Concern | Choice |
|---|---|
| Framework | TanStack Start (Vite 8, TanStack Router file-based routes) |
| Styles | Tailwind v4 (`@tailwindcss/vite`) |
| DB | Postgres via Drizzle ORM (`pg` pool) |
| Auth | Better Auth (email + password, Google SSO, `role` field) |
| Data flow | Route loaders + `createServerFn` RPCs |
| Validation | Zod |

## Architecture

```
src/
  routes/            file-based routes (UI + the /api/auth/$ server route)
  server/
    fn/              createServerFn RPCs — public.ts, practice.ts, admin.ts
    queries.ts       Drizzle reads
    session.ts       Better Auth session helpers (getSession/requireUser/requireAdmin)
    middleware.ts    authMiddleware / adminMiddleware for server functions
  components/        shared UI (header, leaderboard, admin PlayerForm, ui primitives)
  db/                Drizzle schema, client, seed
  lib/auth*.ts       Better Auth server + client config
  router.tsx         router factory
```

Auth is enforced **inside every server function**, not by route guards. The `beforeLoad` checks on
`/admin` and `/practice` exist so signed-out visitors get redirected instead of seeing an error —
the security boundary is the RPC handler.

The root route's `beforeLoad` loads the viewer once and exposes it as router context, so the header
and every guard read the same session.

## Pages

| Route | Description |
|---|---|
| `/` | Home / hero |
| `/tournament` | Current edition info |
| `/tournament/leaderboard` | Live-style leaderboard |
| `/players` | Field of players |
| `/players/$slug` | Bio, career results, practice rounds |
| `/players/$slug/rounds/$roundId` | Hole-by-hole scorecard |
| `/courses`, `/courses/$courseId` | Course list and hole-by-hole stats |
| `/champions` | Year-by-year champions + honour roll |
| `/past`, `/past/$year` | All editions and their final leaderboards |
| `/practice` | Logged-in user logs practice rounds |
| `/sign-in`, `/sign-up` | Auth (email + password, Google) |

## Admin portal (`/admin`, admin role only)

| Route | Description |
|---|---|
| `/admin` | Dashboard counters |
| `/admin/players` | Searchable roster |
| `/admin/players/new` | Create a profile (slug auto-suggested from the name) |
| `/admin/players/$playerId` | Full profile editor — name, slug, country, handicap, hometown, turned pro, photo (with preview), bio, linked user account; plus career record and delete |
| `/admin/users` | Promote/demote admins, link accounts to players |
| `/admin/events` | Create editions, mark the current Cup |
| `/admin/results` | Add/remove final standings per edition |

Guard rails: slugs must be unique and URL-safe, a user account backs at most one player, an admin
cannot demote themselves, and a player with recorded rounds cannot be deleted.

## Scripts

| Command | Does |
|---|---|
| `pnpm dev` | Vite dev server on :3000 |
| `pnpm build` | Production build into `.output/` (`.vercel/output/` on Vercel) |
| `pnpm start` | Serve the production build (`vite preview`) |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint (flat config) |
| `pnpm db:push` / `db:seed` | Drizzle schema push / sample data |
| `pnpm db:import-sqlite` | One-off copy of the legacy `carpe-diem.db` into Postgres |

## Deploying to Vercel

The build runs through [Nitro](https://v3.nitro.build/), added as `nitro()` in `vite.config.ts`.
Nitro detects Vercel from the build environment and emits `.vercel/output` (Build Output API v3) —
a single streaming Vercel Function on `nodejs22.x` plus static assets. No `vercel.json`, build
command or output directory needs setting.

1. **Provision Postgres** — Neon, Vercel Postgres or Supabase. Use the **pooled** (pgbouncer)
   connection string; a serverless function opens a connection per instance.
2. **Import the project** at [vercel.com/new](https://vercel.com/new).
3. **Set environment variables** (Production + Preview):

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | Pooled Postgres connection string |
   | `BETTER_AUTH_SECRET` | A long random string — `openssl rand -base64 32`. **Required**; the build throws in production without it |
   | `BETTER_AUTH_URL` | Optional override for the auth origin, e.g. `https://carpe-diem.vercel.app`. Needed only for a custom domain — otherwise Vercel's `VERCEL_PROJECT_PRODUCTION_URL` (production) and `VERCEL_URL` / `VERCEL_BRANCH_URL` (previews) are trusted automatically |
   | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional; only if Google SSO is wanted |

4. **Create the tables** against the production database:

   ```bash
   DATABASE_URL="<production url>" pnpm db:push
   DATABASE_URL="<production url>" pnpm db:seed          # sample data, or
   DATABASE_URL="<production url>" pnpm db:import-sqlite # copy the old local db
   ```

5. **Google SSO** — add `https://<your-domain>/api/auth/callback/google` as an authorised redirect
   URI. Google rejects unknown URIs, so preview deployments fall back to email + password.

The database migration itself is documented in [`scripts/sqlite-to-postgres.ts`](scripts/sqlite-to-postgres.ts):
SQLite stored booleans as 0/1 and timestamps as epoch seconds, both of which are converted, and the
`serial` sequences are reset afterwards so app inserts do not collide with imported ids.

## Logging practice rounds

A signed-in user with a linked player profile can log practice rounds at `/practice`, either
hole-by-hole or as a total. They appear on that player's public profile. Linking is done via
**Admin → Users**.
