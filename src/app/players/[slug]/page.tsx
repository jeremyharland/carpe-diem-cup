import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getPlayerBySlug,
  getPlayerCareerResults,
  getPlayerPracticeRounds,
  getPlayerPracticeStats,
} from "@/lib/queries";

export default async function PlayerProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const player = await getPlayerBySlug(slug);
  if (!player) notFound();

  const [career, practice, stats] = await Promise.all([
    getPlayerCareerResults(player.id),
    getPlayerPracticeRounds(player.id),
    getPlayerPracticeStats(player.id),
  ]);

  const wins = career.filter((r) => r.position === 1).length;
  const top10 = career.filter((r) => r.position <= 10).length;
  const earnings = career.reduce((s, r) => s + (r.earnings ?? 0), 0);

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      {/* Bio header */}
      <div className="grid md:grid-cols-3 gap-10">
        <div className="md:col-span-2">
          <p className="uppercase tracking-[0.4em] text-xs text-masters-green/70">Player Profile</p>
          <h1 className="font-serif text-4xl mt-1">
            {player.firstName} {player.lastName}
          </h1>
          <p className="mt-2 text-sm uppercase tracking-widest">
            {player.country}
            {player.hometown ? ` · ${player.hometown}` : ""}
            {player.turnedPro ? ` · Turned pro ${player.turnedPro}` : ""}
          </p>
          {player.bio && <p className="mt-5 leading-relaxed">{player.bio}</p>}
        </div>
        <aside className="bg-masters-green text-masters-cream p-6">
          <h3 className="font-serif text-xl border-b border-masters-yellow/50 pb-2 mb-3">
            Career Snapshot
          </h3>
          <dl className="text-sm space-y-2">
            <Stat label="Handicap" value={player.handicap} />
            <Stat label="Cup Wins" value={wins} />
            <Stat label="Top-10s" value={top10} />
            <Stat label="Career Earnings" value={`$${earnings.toLocaleString("en-AU")}`} />
            <Stat label="Practice Rounds" value={Number(stats?.count ?? 0)} />
            {stats?.avgScore != null && (
              <Stat label="Avg. Practice" value={Number(stats.avgScore).toFixed(1)} />
            )}
            {stats?.bestScore != null && (
              <Stat label="Best Practice" value={Number(stats.bestScore)} />
            )}
          </dl>
        </aside>
      </div>

      {/* Career results */}
      <section className="mt-12">
        <h2 className="font-serif text-2xl border-b border-masters-green/40 pb-2">Cup Results</h2>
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
              {career.map((r) => (
                <tr key={r.eventId} className="border-b border-masters-green/15">
                  <td className="px-3 py-2">
                    <Link href={`/past/${r.year}`} className="hover:text-masters-red underline">
                      {r.year}
                    </Link>
                  </td>
                  <td className="px-3 py-2">{r.eventName}</td>
                  <td className="px-3 py-2 text-right font-semibold">{r.position}</td>
                  <td className="px-3 py-2 text-right">
                    {r.toPar === 0 ? "E" : r.toPar > 0 ? `+${r.toPar}` : r.toPar}
                  </td>
                  <td className="px-3 py-2 text-right">{r.totalScore}</td>
                  <td className="px-3 py-2 text-right">
                    {r.earnings ? `$${r.earnings.toLocaleString("en-AU")}` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Practice rounds */}
      <section className="mt-12">
        <h2 className="font-serif text-2xl border-b border-masters-green/40 pb-2">
          Practice Rounds
        </h2>
        {practice.length === 0 ? (
          <p className="mt-3 italic opacity-70">No practice rounds logged.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {practice.map((r) => (
              <li
                key={r.id}
                className="flex items-baseline justify-between border-b border-masters-green/15 py-2 text-sm"
              >
                <div>
                  <span className="font-semibold">
                    {r.playedAt.toLocaleDateString("en-AU", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <span className="ml-3">{r.courseName}</span>
                  {r.notes && <span className="ml-3 italic opacity-70">— {r.notes}</span>}
                </div>
                <div className="font-mono">
                  {r.totalScore}{" "}
                  <span className="text-xs opacity-70">
                    ({r.totalScore - r.coursePar > 0 ? "+" : ""}
                    {r.totalScore - r.coursePar})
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
