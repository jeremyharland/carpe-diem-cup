import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";

/**
 * Layout guard for the admin portal. This is navigation UX only —
 * every admin server function enforces the role check itself.
 */
export const Route = createFileRoute("/admin")({
  beforeLoad: ({ context, location }) => {
    if (!context.viewer) {
      throw redirect({ to: "/sign-in", search: { redirect: location.href } });
    }
    if (context.viewer.role !== "admin") throw redirect({ to: "/" });
    return { admin: context.viewer };
  },
  component: AdminLayout,
});

const tabs = [
  { to: "/admin", label: "Dashboard", exact: true },
  { to: "/admin/players", label: "Players", exact: false },
  { to: "/admin/users", label: "Users", exact: false },
  { to: "/admin/events", label: "Editions", exact: false },
  { to: "/admin/results", label: "Results", exact: false },
] as const;

function AdminLayout() {
  const { admin } = Route.useRouteContext();

  return (
    <div>
      <div className="bg-masters-green-dark text-masters-cream">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="uppercase tracking-[0.4em] text-xs text-masters-yellow">
              Committee Room
            </p>
            <p className="text-sm mt-1 opacity-80">Signed in as {admin.email}</p>
          </div>
          <nav>
            <ul className="flex flex-wrap gap-5 text-xs uppercase tracking-widest">
              {tabs.map((tab) => (
                <li key={tab.to}>
                  <Link
                    to={tab.to}
                    activeOptions={{ exact: tab.exact }}
                    activeProps={{ className: "text-masters-yellow border-masters-yellow" }}
                    className="border-b-2 border-transparent pb-1 hover:text-masters-yellow"
                  >
                    {tab.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <Outlet />
    </div>
  );
}
