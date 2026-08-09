import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchPlayerProfile } from "@/server/fn/public";
import {
  auDate,
  money,
  PageHeading,
  SectionHeading,
  StatTile,
  toPar,
} from "@/components/ui";

export const Route = createFileRoute("/players/$slug/")({
  loader: ({ params }) => fetchPlayerProfile({ data: { slug: params.slug } }),
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [{ title: `${loaderData.player.firstName} ${loaderData.player.lastName} — Carpe Diem Cup` }]
      : [],
  }),
  component: PlayerProfilePage,
});

function PlayerProfilePage() {
  const { player, career, practice, practiceStats, holeStats } = Route.useLoaderData();

  const wins = career.filter((r) => r.position === 1).length;
  const top10 = career.filter((r) => r.position <= 10).length;
  const earnings = career.reduce((sum, r) => sum + (r.earnings ?? 0), 0);

  const pct = (hit: unknown, attempts: unknown) =>
    Number(attempts) > 0 ? `${((Number(hit) / Number(attempts)) * 100).toFixed(0)}%` : "—";

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="grid md:grid-cols-3 gap-10">
        <div className="md:col-span-2">
          <PageHeading
            eyebrow="Player Profile"
            title={`${player.firstName} ${player.lastName}`}
          />
          <p className="mt-3 text-sm uppercase tracking-widest">
            {player.country}
            {player.hometown ? ` · ${player.hometown}` : ""}
            {player.turnedPro ? ` · Turned pro ${player.turnedPro}` : ""}
          </p>
          {player.photoUrl && (
            <img
              src={player.photoUrl}
              alt={`${player.firstName} ${player.lastName}`}
              className="mt-5 w-40 h-40 object-cover border-2 border-masters-green"
            />
          )}
          {player.bio && <p className="mt-5 leading-relaxed">{player.bio}</p>}
        </div>
        <aside className="bg-masters-green text-masters-cream p-6 self-start">
          <h3 className="font-serif text-xl border-b border-masters-yellow/50 pb-2 mb-3">
            Career Snapshot
          </h3>
          <dl className="text-sm space-y-2">
            <Stat label="Handicap" value={player.handicap} />
            <Stat label="Cup Wins" value={wins} />
            <Stat label="Top-10s" value={top10} />
            <Stat label="Earnings" value={money(earnings)} />
            <Stat label="Practice Rounds" value={Number(practiceStats?.count ?? 0)} />
            {practiceStats?.avgScore != null && (
              <Stat label="Avg. Practice" value={Number(practiceStats.avgScore).toFixed(1)} />
            )}
            {practiceStats?.bestScore != null && (
              <Stat label="Best Practice" value={Number(practiceStats.bestScore)} />
            )}
          </dl>
        </aside>
      </div>

      {Number(holeStats?.holesPlayed ?? 0) > 0 && (
        <section className="mt-10 grid sm:grid-cols-2 md:grid-cols-4 gap-4">
          <StatTile label="Holes Played" value={Number(holeStats.holesPlayed)} />
          <StatTile
            label="Avg. Putts / Hole"
            value={Number(holeStats.avgPutts ?? 0).toFixed(2)}
          />
          <StatTile
            label="Fairways Hit"
            value={pct(holeStats.fairwaysHit, holeStats.fairwayAttempts)}
          />
          <StatTile label="GIR" value={pct(holeStats.girHit, holeStats.girAttempts)} />
          <StatTile label="Birdies" value={Number(holeStats.birdies ?? 0)} />
          <StatTile label="Eagles+" value={Number(holeStats.eagles ?? 0)} />
          <StatTile label="Total Putts" value={Number(holeStats.totalPutts ?? 0)} />
        </section>
      )}

      <section className="mt-12">
        <SectionHeading>Cup Results</SectionHeading>
        {career.length === 0 ? (
          <p className="mt-3 italic opacity-70">No tournament results yet.</p>
        ) : (
          <table className="mt-4 w-full text-sm">
            <thead className="bg-masters-green/10 uppercase tracking-widest text-xs">
              <tr>
                <th className="px-3 py-2 text-left">Year</th>
                <th className="px-3 py-2 text-left">Event</th>
                <th className="px-3 py-2 text-right">Pos</th>
                <th className="px-3 py-2 text-right">To Par</th>
                <th className="px-3 py-2 text-right">Total</th>
                <th className="px-3 py-2 text-right">Earnings</th>
              </tr>
            </thead>
            <tbody>
              {career.map((result) => (
                <tr key={result.eventId} className="border-b border-masters-green/15">
                  <td className="px-3 py-2">
                    <Link
                      to="/past/$year"
                      params={{ year: String(result.year) }}
                      className="hover:text-masters-red underline"
                    >
                      {result.year}
                    </Link>
                  </td>
                  <td className="px-3 py-2">{result.eventName}</td>
                  <td className="px-3 py-2 text-right font-semibold">{result.position}</td>
                  <td className="px-3 py-2 text-right">{toPar(result.toPar)}</td>
                  <td className="px-3 py-2 text-right">{result.totalScore}</td>
                  <td className="px-3 py-2 text-right">{money(result.earnings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="mt-12">
        <SectionHeading>Practice Rounds</SectionHeading>
        {practice.length === 0 ? (
          <p className="mt-3 italic opacity-70">No practice rounds logged.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {practice.map((round) => (
              <li
                key={round.id}
                className="flex items-baseline justify-between border-b border-masters-green/15 py-2 text-sm"
              >
                <div>
                  <Link
                    to="/players/$slug/rounds/$roundId"
                    params={{ slug: player.slug, roundId: String(round.id) }}
                    className="font-semibold hover:text-masters-red underline"
                  >
                    {auDate(round.playedAt, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </Link>
                  <span className="ml-3">{round.courseName}</span>
                  {round.notes && <span className="ml-3 italic opacity-70">— {round.notes}</span>}
                </div>
                <div className="font-mono">
                  {round.totalScore}{" "}
                  <span className="text-xs opacity-70">
                    ({toPar(round.totalScore - round.coursePar)})
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between border-b border-masters-yellow/20 pb-1">
      <dt className="uppercase tracking-widest opacity-80">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
