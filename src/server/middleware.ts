import { createMiddleware } from "@tanstack/react-start";
import { requireAdmin, requireUser } from "./session";

/**
 * Every server function that touches private data must carry one of these.
 * Route guards are UX only — server functions are directly callable endpoints.
 */
export const authMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const session = await requireUser();
    return next({ context: { session, user: session.user } });
  },
);

export const adminMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const session = await requireAdmin();
    return next({ context: { session, user: session.user } });
  },
);
