import { useState } from "react";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { deletePlayer, fetchAdminPlayer, updatePlayer } from "@/server/fn/admin";
import { PlayerForm, type PlayerFormValues } from "@/components/admin/PlayerForm";
import { money, PageHeading, SectionHeading, StatTile, toPar } from "@/components/ui";

export const Route = createFileRoute("/admin/players/$playerId")({
  loader: ({ params }) => {
    const playerId = Number(params.playerId);
    if (!Number.isInteger(playerId)) throw notFound();
    return fetchAdminPlayer({ data: { playerId } });
  },
  component: EditPlayerPage,
});

function EditPlayerPage() {
  const router = useRouter();
  const { player, career, users, roundCount } = Route.useLoaderData();
  const save = useServerFn(updatePlayer);
  const remove = useServerFn(deletePlayer);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const initial: PlayerFormValues = {
    firstName: player.firstName,
    lastName: player.lastName,
    slug: player.slug,
    country: player.country,
    handicap: player.handicap,
    hometown: player.hometown,
    turnedPro: player.turnedPro,
    photoUrl: player.photoUrl,
    bio: player.bio,
    userId: player.userId,
  };

  const wins = career.filter((result) => result.position === 1).length;
  const earnings = career.reduce((sum, result) => sum + (result.earnings ?? 0), 0);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <PageHeading
        eyebrow="Player Profiles"
        title={`${player.firstName} ${player.lastName}`}
      />
      <p className="mt-3 text-sm">
        <Link
          to="/players/$slug"
          params={{ slug: player.slug }}
          className="text-masters-red underline"
        >
          View public profile →
        </Link>
      </p>

      <div className="mt-8 grid lg:grid-cols-3 gap-10 items-start">
        <div className="lg:col-span-2">
          {savedAt && (
            <p className="mb-4 border border-masters-green/40 bg-masters-green/5 px-4 py-2 text-sm">
              Saved at {savedAt}.
            </p>
          )}
          <PlayerForm
            key={player.id}
            initial={initial}
            users={users}
            submitLabel="Save changes"
            onSubmit={async (values) => {
              await save({ data: { ...values, id: player.id } });
              await router.invalidate();
              setSavedAt(new Date().toLocaleTimeString("en-AU"));
            }}
            onDelete={async () => {
              await remove({ data: { id: player.id } });
              await router.invalidate();
              router.navigate({ to: "/admin/players" });
            }}
          />
        </div>

        <aside className="space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <StatTile label="Cup wins" value={wins} />
            <StatTile label="Starts" value={career.length} />
            <StatTile label="Rounds" value={roundCount} />
            <StatTile label="Earnings" value={money(earnings)} />
          </div>

          <div>
            <SectionHeading>Career record</SectionHeading>
            {career.length === 0 ? (
              <p className="mt-3 text-sm italic opacity-70">No results recorded.</p>
            ) : (
              <ul className="mt-3 text-sm space-y-1">
                {career.map((result) => (
                  <li
                    key={result.eventId}
                    className="flex justify-between border-b border-masters-green/15 py-1"
                  >
                    <span>
                      {result.year} — {result.eventName}
                    </span>
                    <span className="font-mono">
                      {result.position} · {toPar(result.toPar)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs opacity-60">
              Standings are edited under{" "}
              <Link to="/admin/results" className="underline">
                Results
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
