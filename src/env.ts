import { z } from "zod";

/**
 * Validated server environment.
 *
 * SERVER ONLY — importing this from a component or a route module would pull
 * `DATABASE_URL` and `BETTER_AUTH_SECRET` into the client bundle. Read it from
 * `createServerFn` handlers, `src/server/*`, `src/db/*` and `src/lib/auth.ts`.
 *
 * Parsing once at module scope means a missing variable fails loudly on the
 * first request rather than as a confusing error deep in a query. Vercel
 * populates `process.env` before module evaluation, so this is safe here; an
 * edge runtime that injects env per-request would need a lazy read instead.
 */
const serverEnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),

    DATABASE_URL: z.string().min(1),
    DATABASE_POOL_MAX: z.coerce.number().int().positive().default(5),

    BETTER_AUTH_SECRET: z.string().min(32).optional(),
    BETTER_AUTH_URL: z.url().optional(),

    GOOGLE_CLIENT_ID: z.string().min(1).optional(),
    GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),

    VERCEL_PROJECT_PRODUCTION_URL: z.string().min(1).optional(),
    VERCEL_URL: z.string().min(1).optional(),
    VERCEL_BRANCH_URL: z.string().min(1).optional(),
  })
  .superRefine((env, ctx) => {
    // A shared fallback secret would let anyone forge a session cookie, so it
    // is tolerated for local development only.
    if (env.NODE_ENV === "production" && !env.BETTER_AUTH_SECRET) {
      ctx.addIssue({
        code: "custom",
        path: ["BETTER_AUTH_SECRET"],
        message: "Required in production — generate one with `openssl rand -base64 32`.",
      });
    }
    // Half-configured Google SSO fails at the redirect instead of at boot.
    if (Boolean(env.GOOGLE_CLIENT_ID) !== Boolean(env.GOOGLE_CLIENT_SECRET)) {
      ctx.addIssue({
        code: "custom",
        path: ["GOOGLE_CLIENT_SECRET"],
        message: "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set together, or neither.",
      });
    }
  });

/**
 * Vercel stores an unset variable as an empty string, which would satisfy
 * `.optional()` and defeat every `min(1)`. Treat blank as absent.
 */
const rawEnv = Object.fromEntries(
  Object.entries(process.env).filter(([, value]) => value !== undefined && value !== ""),
);

const parsed = serverEnvSchema.safeParse(rawEnv);

if (!parsed.success) {
  throw new Error(
    `Invalid environment variables — copy .env.example to .env and fill it in.\n\n${z.prettifyError(
      parsed.error,
    )}`,
  );
}

export const serverEnv = parsed.data;
export type ServerEnv = typeof serverEnv;
