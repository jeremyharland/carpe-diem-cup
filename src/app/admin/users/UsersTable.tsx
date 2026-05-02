"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  playerId: number | null;
  playerName: string | null;
};
type PlayerOption = { id: number; firstName: string; lastName: string };

async function patchUser(id: string, body: object) {
  const r = await fetch(`/api/admin/users/${id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message ?? "Update failed");
  return r.json();
}

export function UsersTable({ users, players }: { users: UserRow[]; players: PlayerOption[] }) {
  const router = useRouter();
  const qc = useQueryClient();
  const refresh = () => {
    qc.invalidateQueries();
    router.refresh();
  };

  const roleMut = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => patchUser(id, { role }),
    onSuccess: refresh,
  });
  const linkMut = useMutation({
    mutationFn: ({ id, playerId }: { id: string; playerId: number | null }) =>
      patchUser(id, { playerId }),
    onSuccess: refresh,
  });

  return (
    <table className="w-full text-sm border border-masters-green/30">
      <thead className="bg-masters-green text-masters-cream uppercase tracking-widest text-xs">
        <tr>
          <th className="px-3 py-2 text-left">Email</th>
          <th className="px-3 py-2 text-left">Name</th>
          <th className="px-3 py-2">Role</th>
          <th className="px-3 py-2">Linked Player</th>
        </tr>
      </thead>
      <tbody>
        {users.map((u) => (
          <tr key={u.id} className="border-b border-masters-green/15">
            <td className="px-3 py-2">{u.email}</td>
            <td className="px-3 py-2">{u.name}</td>
            <td className="px-3 py-2 text-center">
              <select
                defaultValue={u.role}
                onChange={(e) => roleMut.mutate({ id: u.id, role: e.target.value })}
                className="border border-masters-green/40 bg-white px-2 py-1 text-xs"
              >
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </td>
            <td className="px-3 py-2 text-center">
              <select
                defaultValue={u.playerId ?? ""}
                onChange={(e) =>
                  linkMut.mutate({
                    id: u.id,
                    playerId: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="border border-masters-green/40 bg-white px-2 py-1 text-xs"
              >
                <option value="">— none —</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.firstName} {p.lastName}
                  </option>
                ))}
              </select>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
