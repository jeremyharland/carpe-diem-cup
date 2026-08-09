import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchAdminOverview } from "@/server/fn/admin";
import { DarkStatTile, PageHeading } from "@/components/ui";

export const Route = createFileRoute("/admin/")({
  loader: () => fetchAdminOverview(),
  component: AdminDashboard,
});

const cards = [
  {
    to: "/admin/players",
    title: "Player Profiles",
    body: "Create and edit bios, photos, handicaps, hometowns and account links.",
  },
  {
    to: "/admin/users",
    title: "Manage Users",
    body: "Promote or demote admins and link accounts to player profiles.",
  },
  {
    to: "/admin/events",
    title: "Manage Editions",
    body: "Schedule editions, set the current Cup, pick the venue.",
  },
  {
    to: "/admin/results",
    title: "Record Results",
    body: "Add or remove final standings for any edition.",
  },
] as const;

function AdminDashboard() {
  const overview = Route.useLoaderData();
  const { admin } = Route.useRouteContext();

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <PageHeading title="Admin Dashboard" lede={`Welcome, ${admin.name}.`} />

      <section className="mt-8 grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <DarkStatTile label="Users" value={overview.users} />
        <DarkStatTile label="Players" value={overview.players} />
        <DarkStatTile label="Editions" value={overview.events} />
        <DarkStatTile label="Rounds" value={overview.rounds} />
        <DarkStatTile label="Unlinked players" value={overview.unlinkedPlayers} />
      </section>

      <section className="mt-12 grid md:grid-cols-2 gap-6">
        {cards.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="block border border-masters-green/30 px-5 py-5 hover:bg-masters-green hover:text-masters-cream transition"
          >
            <h3 className="font-serif text-xl">{card.title}</h3>
            <p className="text-sm mt-1">{card.body}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
