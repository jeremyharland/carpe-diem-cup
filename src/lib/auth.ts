import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import * as schema from "@/db/schema";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

/** Google SSO is optional — the app runs fine with email + password alone. */
export const googleEnabled = Boolean(googleClientId && googleClientSecret);

/**
 * Cookies and OAuth callbacks are signed against this origin, so it has to be
 * the URL the browser actually used. Set BETTER_AUTH_URL to the production
 * domain; the VERCEL_URL fallback keeps preview deployments working (email +
 * password only — Google rejects redirect URIs it has not been given).
 */
const baseURL =
  process.env.BETTER_AUTH_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

/**
 * A shared fallback secret would let anyone forge a session cookie, so it is
 * tolerated for local development only.
 */
const authSecret = process.env.BETTER_AUTH_SECRET;
if (!authSecret && process.env.NODE_ENV === "production") {
  throw new Error("BETTER_AUTH_SECRET must be set in production.");
}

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
  secret: authSecret ?? "dev-secret-change-me-please-32chars-min!!",
  baseURL,
});

export type Session = typeof auth.$Infer.Session;
