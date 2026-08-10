/**
 * Ambient types for the environment variables this app reads.
 *
 * `@types/node` types `process.env` as `Dict<string>`, so every lookup is
 * `string | undefined` and typos go unnoticed. Declaring the known keys here
 * gives autocomplete and documents which ones actually exist, including in
 * places Zod validation does not reach (`drizzle.config.ts`, `scripts/`).
 *
 * Optionality here mirrors reality — most of these are genuinely absent in
 * some environment. `src/env.ts` is what turns them into guaranteed values.
 *
 * There is no `ImportMetaEnv` block because nothing is exposed to the browser:
 * every variable below is server-only. Client-side variables would need a
 * `VITE_` prefix and would belong in an `ImportMetaEnv` interface here.
 */
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      readonly NODE_ENV?: "development" | "production" | "test";

      /** Pooled Postgres connection string. */
      readonly DATABASE_URL?: string;
      /** Max connections per serverless instance. Defaults to 5. */
      readonly DATABASE_POOL_MAX?: string;

      /** Signing key for session cookies. Required in production. */
      readonly BETTER_AUTH_SECRET?: string;
      /** Overrides the auth origin; only needed for a custom domain. */
      readonly BETTER_AUTH_URL?: string;

      /** Google SSO. The sign-in button only appears when both are set. */
      readonly GOOGLE_CLIENT_ID?: string;
      readonly GOOGLE_CLIENT_SECRET?: string;

      /** Injected by Vercel. See https://vercel.com/docs/environment-variables/system-environment-variables */
      readonly VERCEL_PROJECT_PRODUCTION_URL?: string;
      readonly VERCEL_URL?: string;
      readonly VERCEL_BRANCH_URL?: string;

      /** Script-only: promotes an existing user to admin during `pnpm db:seed`. */
      readonly PROMOTE_EMAIL?: string;
      /** Script-only: source database for `pnpm db:import-sqlite`. */
      readonly DB_FILE?: string;
    }
  }
}

export {};
