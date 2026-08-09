import { createFileRoute } from "@tanstack/react-router";
import { auth } from "@/lib/auth";

/** Better Auth owns every method under /api/auth/*, including the Google OAuth callback. */
export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => auth.handler(request),
      POST: ({ request }) => auth.handler(request),
    },
  },
});
