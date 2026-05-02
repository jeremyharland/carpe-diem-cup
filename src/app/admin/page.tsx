import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { db } from "@/db";
import { user, players, events } from "@/db/schema";
import { sql } from "drizzle-orm";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  if ((session.user as { role?: string }).role !== "admin") {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="font-serif text-3xl">Admin</h1>
        <p className="mt-4 text-masters-red">
          Forbidden. Your account is not an admin. Ask another admin to elevate your role, or
          promote yourself via the seed script.
        </p>
      </div>
    );
  }

  const [{ userCount }] = await db
    .select({ userCount: sql<number>`COUNT(*)` })
    .from(user);
  const [{ playerCount }] = await db
    .select({ playerCount: sql<number>`COUNT(*)` })
    .from(players);
  const [{ eventCount }] = await db
    .select({ eventCount: sql<number>`COUNT(*)` })
    .from(events);

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="font-serif text-4xl border-b-2 border-masters-green pb-3">
        Admin Dashboard
      </h1>
      <p className="mt-3 text-sm">Welcome, {session.user.name}.</p>

      <section className="mt-8 grid sm:grid-cols-3 gap-5">
        <StatBox label="Users" value={userCount} />
        <StatBox label="Players" value={playerCount} />
        <StatBox label="Events" value={eventCount} />
      </section>

      <section className="mt-12 grid md:grid-cols-2 gap-6">
        <AdminCard
          title="Manage Users"
          body="Promote/demote admins, link users to player profiles."
          href="/admin/users"
        />
        <AdminCard
          title="Manage Players"
          body="Create and edit player bios, photos, and handicaps."
          href="/admin/players"
        />
        <AdminCard
          title="Manage Events"
          body="Schedule editions, set the current Cup, edit venues and dates."
          href="/admin/events"
        />
        <AdminCard
          title="Record Results"
          body="Add or edit final standings for any edition."
          href="/admin/results"
        />
      </section>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-masters-green text-masters-cream p-6 text-center">
      <p className="font-serif text-4xl text-masters-yellow">{value}</p>
      <p className="text-xs uppercase tracking-widest mt-1">{label}</p>
    </div>
  );
}

function AdminCard({ title, body, href }: { title: string; body: string; href: string }) {
  return (
    <Link
      href={href}
      className="block border border-masters-green/30 px-5 py-5 hover:bg-masters-green hover:text-masters-cream transition"
    >
      <h3 className="font-serif text-xl">{title}</h3>
      <p className="text-sm mt-1">{body}</p>
    </Link>
  );
}
