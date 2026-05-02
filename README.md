# The Carpe Diem Cup

A parody replica of the Masters Tournament website — set in Australia, in the spirit of *seizing the day*. Built with Next.js, Tailwind, Drizzle (SQLite), Better Auth, and TanStack Query.

> Not affiliated with Augusta National Golf Club. Strictly for fun.

## Quick start

```bash
pnpm install
cp .env.example .env
pnpm db:push       # create tables
pnpm db:seed       # load sample players + 3 editions
pnpm dev
```

Visit http://localhost:3000.

### Become an admin

1. Visit `/sign-up` and create a user.
2. Promote yourself:

```bash
PROMOTE_EMAIL="you@example.com" pnpm db:seed
```

(or set the user's `role` column to `admin` directly in `carpe-diem.db`).

The `Admin` link appears in the nav once your account has the `admin` role.

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Styles | Tailwind v4 |
| DB | SQLite via Drizzle ORM |
| Auth | Better Auth (email + password, role field) |
| Client state | TanStack Query |
| Validation | Zod |

## Domain model

Extended from the original mock-up with:

- `user / session / account / verification` — Better Auth tables
- `players.userId` — link an auth user to a player profile
- `events.year` + `events.isCurrent` — track editions
- `rounds.isPractice` — distinguish practice from tournament rounds
- `scores.fairwayHit / putts / girHit` — richer hole-by-hole stats
- `eventResults` — cached final standings for fast leaderboards

## Pages

| Route | Description |
|---|---|
| `/` | Home / hero |
| `/tournament` | Current edition info |
| `/tournament/leaderboard` | Live-style leaderboard |
| `/players` | Field of players |
| `/players/[slug]` | Bio, career results, practice rounds |
| `/past` | All editions |
| `/past/[year]` | Final leaderboard for that year |
| `/practice` | Logged-in user logs practice rounds |
| `/sign-in`, `/sign-up` | Auth |
| `/admin` | Dashboard (admin only) |
| `/admin/users` | Promote roles, link auth ↔ player |
| `/admin/players` | CRUD player bios |
| `/admin/events` | Create editions, mark current |
| `/admin/results` | Record final standings |

## Logging practice rounds

A signed-in user with a linked player profile can log practice rounds at `/practice`. They appear on that player's public profile. Linking is done via `Admin → Manage Users`.
