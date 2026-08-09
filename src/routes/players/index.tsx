import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchPlayers } from "@/server/fn/public";
import { PageHeading } from "@/components/ui";

export const Route = createFileRoute("/players/")({
  loader: () => fetchPlayers(),
  component: PlayersPage,
});

function PlayersPage() {
  const players = Route.useLoaderData();

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <PageHeading
        title="Players"
        lede="The men and women of the Carpe Diem Cup field."
      />
      <ul className="mt-8 grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        {players.map((player) => (
          <li key={player.id}>
            <Link
              to="/players/$slug"
              params={{ slug: player.slug }}
              className="block border border-masters-green/30 px-4 py-3 hover:bg-masters-green hover:text-masters-cream transition"
            >
              <p className="font-serif text-lg">
                {player.firstName} {player.lastName}
              </p>
              <p className="text-xs uppercase tracking-widest opacity-70">
                {player.country} · HCP {player.handicap}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
