import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { serverEnv } from "@/env";

const googleClientId = serverEnv.GOOGLE_CLIENT_ID;
const googleClientSecret = serverEnv.GOOGLE_CLIENT_SECRET;

/** Google SSO is optional — the app runs fine with email + password alone. */
export const googleEnabled = Boolean(googleClientId && googleClientSecret);

/**
 * Cookies and OAuth callbacks are signed against this origin, so it has to be
 * the URL the browser actually used. BETTER_AUTH_URL wins; otherwise fall back
 * to the project's stable production domain, then to the per-deployment URL.
 * VERCEL_URL alone is wrong for production — it is the immutable deployment
 * host, never the domain visitors type.
 */
const vercelProductionUrl = serverEnv.VERCEL_PROJECT_PRODUCTION_URL;
const vercelDeploymentUrl = serverEnv.VERCEL_URL;
const vercelBranchUrl = serverEnv.VERCEL_BRANCH_URL;

const baseURL =
  serverEnv.BETTER_AUTH_URL ??
  (vercelProductionUrl
    ? `https://${vercelProductionUrl}`
    : vercelDeploymentUrl
      ? `https://${vercelDeploymentUrl}`
      : "http://localhost:3000");

/**
 * Better Auth rejects requests whose Origin is not in this list ("Invalid
 * origin"). A preview deployment is reachable under both its immutable
 * deployment URL and its branch alias, so both have to be trusted.
 */
const trustedOrigins = [
  baseURL,
  ...(vercelDeploymentUrl ? [`https://${vercelDeploymentUrl}`] : []),
  ...(vercelBranchUrl ? [`https://${vercelBranchUrl}`] : []),
].filter((origin, index, all) => all.indexOf(origin) === index);

/** `src/env.ts` guarantees this is set in production; the fallback is dev-only. */
const authSecret = serverEnv.BETTER_AUTH_SECRET ?? "dev-secret-change-me-please-32chars-min!!";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: googleClientId!,
          clientSecret: googleClientSecret!,
        },
      }
    : {},
  account: {
    accountLinking: {
      enabled: true,
      // Google verifies email ownership, so linking to an existing
      // email+password account of the same address is safe.
      trustedProviders: ["google"],
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
    },
  },
  session: {
    cookieCache: { enabled: true, maxAge: 60 * 5 },
  },
  secret: authSecret,
  baseURL,
  trustedOrigins,
});

export type Session = typeof auth.$Infer.Session;
