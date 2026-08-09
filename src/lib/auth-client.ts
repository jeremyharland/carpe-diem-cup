import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;

/** Kick off the Google OAuth redirect, returning to `callbackURL` afterwards. */
export function signInWithGoogle(callbackURL = "/") {
  return signIn.social({ provider: "google", callbackURL });
}
