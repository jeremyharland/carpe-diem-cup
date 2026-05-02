import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { db } from "@/db";
import { players } from "@/db/schema";
import { PlayersAdmin } from "./PlayersAdmin";

export default async function AdminPlayersPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  if ((session.user as { role?: string }).role !== "admin") redirect("/admin");
  const list = await db.select().from(players).orderBy(players.lastName);
  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="font-serif text-3xl border-b-2 border-masters-green pb-2">Manage Players</h1>
      <PlayersAdmin initial={list} />
    </div>
  );
}
