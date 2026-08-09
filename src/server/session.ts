import { getRequest } from "@tanstack/react-start/server";
import { auth } from "@/lib/auth";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: string;
};

/**
 * Reads the Better Auth session for the in-flight request.
 * Must only be called inside a server function / server route handler.
 */
export async function getSession() {
  const session = await auth.api.getSession({ headers: getRequest().headers });
  if (!session) return null;
  const user = session.user as SessionUser;
  return { ...session, user: { ...user, role: user.role ?? "user" } };
}

export async function requireUser() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function requireAdmin() {
  const session = await requireUser();
  if (session.user.role !== "admin") throw new Error("FORBIDDEN");
  return session;
}
