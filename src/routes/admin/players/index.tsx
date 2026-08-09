import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchAdminPlayers } from "@/server/fn/admin";
import { PageHeading } from "@/components/ui";

export const Route = createFileRoute("/admin/players/")({
  loader: () => fetchAdminPlayers(),
  component: AdminPlayersPage,
});

function AdminPlayersPage() {
  const players = Route.useLoaderData();
  const [query, setQuery] = useState("");

  const term = query.trim().toLowerCase();
  const visible = term
    ? players.filter((player) =>
        `${player.firstName} ${player.lastName} ${player.slug} ${player.userEmail ?? ""}`
          .toLowerCase()
          .includes(term),
      )
    : players;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <PageHeading
        title="Player Profiles"
        lede="Everything shown on a player's public page is edited here."
      />

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name, slug or email"
          className="border border-masters-green/40 px-3 py-2 bg-white text-sm w-72"
        />
        <Link
          to="/admin/players/new"
          className="bg-masters-green text-masters-cream px-5 py-2 uppercase tracking-widest text-xs hover:bg-masters-green-dark"
        >
          + New player
        </Link>
        <span className="text-xs uppercase tracking-widest opacity-60">
          {visible.length} of {players.length}
        </span>
      </div>

      <div className="mt-6 overflow-x-auto border border-masters-green/30">
        <table className="w-full text-sm">
          <thead className="bg-masters-green text-masters-cream uppercase tracking-widest text-xs">
            <tr>
              <th className="px-3 py-2 text-left">Player</th>
              <th className="px-3 py-2 text-left">Slug</th>
              <th className="px-3 py-2">Country</th>
              <th className="px-3 py-2 text-right">HCP</th>
              <th className="px-3 py-2 text-left">Hometown</th>
              <th className="px-3 py-2 text-left">Linked account</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {visible.map((player, index) => (
              <tr key={player.id} className={index % 2 ? "bg-masters-cream" : "bg-white"}>
                <td className="px-3 py-2 font-semibold">
                  {player.firstName} {player.lastName}
                </td>
                <td className="px-3 py-2 font-mono text-xs">{player.slug}</td>
                <td className="px-3 py-2 text-center">{player.country}</td>
                <td className="px-3 py-2 text-right">{player.handicap}</td>
                <td className="px-3 py-2">{player.hometown ?? "—"}</td>
                <td className="px-3 py-2">
                  {player.userEmail ?? <span className="opacity-50">not linked</span>}
                </td>
                <td className="px-3 py-2 text-right whitespace-nowrap">
                  <Link
                    to="/admin/players/$playerId"
                    params={{ playerId: String(player.id) }}
                    className="text-masters-red underline text-xs uppercase tracking-widest"
                  >
                    Edit
                  </Link>
                  <Link
                    to="/players/$slug"
                    params={{ slug: player.slug }}
                    className="ml-3 underline text-xs uppercase tracking-widest opacity-70"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center italic opacity-70">
                  No players match that search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
