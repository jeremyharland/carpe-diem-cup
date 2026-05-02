import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { db } from "@/db";
import { events, venues } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { EventsAdmin } from "./EventsAdmin";

export default async function AdminEventsPage() {
  const s = await getSession();
  if (!s) redirect("/sign-in");
  if ((s.user as { role?: string }).role !== "admin") redirect("/admin");
  const list = await db
    .select({
      id: events.id,
      name: events.name,
      year: events.year,
      scheduleDate: events.scheduleDate,
      isCurrent: events.isCurrent,
      venueId: events.venueId,
      venueName: venues.name,
    })
    .from(events)
    .leftJoin(venues, eq(events.venueId, venues.id))
    .orderBy(desc(events.year));
  const venueList = await db.select().from(venues).orderBy(venues.name);
  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="font-serif text-3xl border-b-2 border-masters-green pb-2">Manage Events</h1>
      <EventsAdmin
        initial={list.map((e) => ({ ...e, scheduleDate: e.scheduleDate.toISOString() }))}
        venues={venueList}
      />
    </div>
  );
}
