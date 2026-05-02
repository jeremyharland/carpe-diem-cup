import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { db } from "@/db";
import { user, players } from "@/db/schema";
import { eq } from "drizzle-orm";
import { UsersTable } from "./UsersTable";

export default async function AdminUsersPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  if ((session.user as { role?: string }).role !== "admin") redirect("/admin");

  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      playerId: players.id,
      playerName: players.firstName,
    })
    .from(user)
    .leftJoin(players, eq(players.userId, user.id))
    .orderBy(user.email);

  const allPlayers = await db
    .select({ id: players.id, firstName: players.firstName, lastName: players.lastName })
    .from(players)
    .orderBy(players.lastName);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="font-serif text-3xl border-b-2 border-masters-green pb-2">Manage Users</h1>
      <p className="mt-3 text-sm">
        Promote users to admin and link auth accounts to player profiles.
      </p>
      <div className="mt-6">
        <UsersTable users={rows} players={allPlayers} />
      </div>
    </div>
  );
}
