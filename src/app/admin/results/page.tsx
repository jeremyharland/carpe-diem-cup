import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { db } from "@/db";
import { events, players } from "@/db/schema";
import { desc } from "drizzle-orm";
import { ResultsAdmin } from "./ResultsAdmin";

export default async function AdminResultsPage() {
  const s = await getSession();
  if (!s) redirect("/sign-in");
  if ((s.user as { role?: string }).role !== "admin") redirect("/admin");
  const eventList = await db
    .select({ id: events.id, name: events.name, year: events.year })
    .from(events)
    .orderBy(desc(events.year));
  const playerList = await db
    .select({ id: players.id, firstName: players.firstName, lastName: players.lastName })
    .from(players)
    .orderBy(players.lastName);
  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="font-serif text-3xl border-b-2 border-masters-green pb-2">Record Results</h1>
      <ResultsAdmin events={eventList} players={playerList} />
    </div>
  );
}
