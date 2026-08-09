import { useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { fetchAdminUsers, linkUserToPlayer, setUserRole } from "@/server/fn/admin";
import { auDate, PageHeading } from "@/components/ui";

export const Route = createFileRoute("/admin/users")({
  loader: () => fetchAdminUsers(),
  component: AdminUsersPage,
});

function AdminUsersPage() {
  const router = useRouter();
  const { users, playerOptions } = Route.useLoaderData();
  const { admin } = Route.useRouteContext();
  const changeRole = useServerFn(setUserRole);
  const changeLink = useServerFn(linkUserToPlayer);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function mutate(userId: string, action: () => Promise<unknown>) {
    setError(null);
    setBusy(userId);
    try {
      await action();
      await router.invalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <PageHeading
        title="Manage Users"
        lede="Promote users to admin and link accounts to player profiles."
      />

      {error && <p className="mt-4 text-masters-red text-sm">{error}</p>}

      <div className="mt-8 overflow-x-auto border border-masters-green/30">
        <table className="w-full text-sm">
          <thead className="bg-masters-green text-masters-cream uppercase tracking-widest text-xs">
            <tr>
              <th className="px-3 py-2 text-left">Email</th>
              <th className="px-3 py-2 text-left">Name</th>
              <th className="px-3 py-2 text-left">Joined</th>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2">Linked player</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={user.id} className={index % 2 ? "bg-masters-cream" : "bg-white"}>
                <td className="px-3 py-2">
                  {user.email}
                  {user.id === admin.id && (
                    <span className="ml-2 text-[10px] uppercase tracking-widest text-masters-red">
                      you
                    </span>
                  )}
                </td>
                <td className="px-3 py-2">{user.name}</td>
                <td className="px-3 py-2 text-xs opacity-70">
                  {auDate(user.createdAt, { day: "numeric", month: "short", year: "numeric" })}
                </td>
                <td className="px-3 py-2 text-center">
                  <select
                    value={user.role}
                    disabled={busy === user.id}
                    onChange={(event) =>
                      mutate(user.id, () =>
                        changeRole({
                          data: {
                            userId: user.id,
                            role: event.target.value as "user" | "admin",
                          },
                        }),
                      )
                    }
                    className="border border-masters-green/40 bg-white px-2 py-1 text-xs"
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="px-3 py-2 text-center">
                  <select
                    value={user.playerId ?? ""}
                    disabled={busy === user.id}
                    onChange={(event) =>
                      mutate(user.id, () =>
                        changeLink({
                          data: {
                            userId: user.id,
                            playerId: event.target.value ? Number(event.target.value) : null,
                          },
                        }),
                      )
                    }
                    className="border border-masters-green/40 bg-white px-2 py-1 text-xs"
                  >
                    <option value="">— none —</option>
                    {playerOptions.map((player) => (
                      <option key={player.id} value={player.id}>
                        {player.firstName} {player.lastName}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs opacity-60">
        Profile details live under{" "}
        <Link to="/admin/players" className="underline">
          Players
        </Link>
        .
      </p>
    </div>
  );
}
