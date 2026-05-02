import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { rounds, courses, venues } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getPlayerBySlug, getPlayerScorecard } from "@/lib/queries";

export default async function RoundDetailPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;
  const player = await getPlayerBySlug(slug);
  if (!player) notFound();
  const idNum = Number(id);
  if (!Number.isFinite(idNum)) notFound();

  const [row] = await db
    .select({
      id: rounds.id,
      playerId: rounds.playerId,
      isPractice: rounds.isPractice,
      totalScore: rounds.totalScore,
      playedAt: rounds.playedAt,
      notes: rounds.notes,
      courseId: courses.id,
      courseName: courses.name,
      coursePar: courses.par,
      venueName: venues.name,
    })
    .from(rounds)
    .innerJoin(courses, eq(rounds.courseId, courses.id))
    .leftJoin(venues, eq(courses.venueId, venues.id))
    .where(eq(rounds.id, idNum))
    .limit(1);
  if (!row || row.playerId !== player.id) notFound();

  const card = await getPlayerScorecard(idNum);

  const front = card.filter((c) => c.number <= 9);
  const back = card.filter((c) => c.number > 9);
  const sum = (rows: typeof card, key: "score" | "putts") =>
    rows.reduce((s, r) => s + (Number(r[key]) || 0), 0);
  const parSum = (rows: typeof card) => rows.reduce((s, r) => s + r.par, 0);

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <p className="uppercase tracking-[0.4em] text-xs text-masters-green/70">
        <Link href={`/players/${player.slug}`} className="underline">
          {player.firstName} {player.lastName}
        </Link>{" "}
        — Scorecard
      </p>
      <h1 className="font-serif text-3xl mt-1">
        {row.courseName}
        <span className="text-base font-sans opacity-70 ml-3">
          {row.playedAt.toLocaleDateString("en-AU", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>
      </h1>
      <p className="text-sm mt-1">
        {row.venueName} · Par {row.coursePar} ·{" "}
        {row.isPractice ? "Practice round" : "Tournament round"}
      </p>
      {row.notes && <p className="italic mt-2 text-sm">&ldquo;{row.notes}&rdquo;</p>}

      {card.length === 0 ? (
        <p className="mt-8 italic opacity-70">
          No hole-by-hole scores recorded for this round (total only: {row.totalScore}).
        </p>
      ) : (
        <>
          <Scorecard label="Front 9" rows={front} parSum={parSum(front)} sumScore={sum(front, "score")} sumPutts={sum(front, "putts")} />
          {back.length > 0 && (
            <Scorecard label="Back 9" rows={back} parSum={parSum(back)} sumScore={sum(back, "score")} sumPutts={sum(back, "putts")} />
          )}
          <div className="mt-6 grid sm:grid-cols-4 gap-3 text-center">
            <SmallStat label="Total" value={row.totalScore} />
            <SmallStat
              label="To Par"
              value={
                row.totalScore - row.coursePar === 0
                  ? "E"
                  : row.totalScore - row.coursePar > 0
                  ? `+${row.totalScore - row.coursePar}`
                  : row.totalScore - row.coursePar
              }
            />
            <SmallStat label="Total Putts" value={sum(card, "putts")} />
            <SmallStat
              label="Avg Putts / Hole"
              value={(sum(card, "putts") / card.length).toFixed(2)}
            />
          </div>
        </>
      )}
    </div>
  );
}

function Scorecard({
  label,
  rows,
  parSum,
  sumScore,
  sumPutts,
}: {
  label: string;
  rows: { number: number; par: number; distance: number | null; score: number; putts: number | null; fairwayHit: boolean | null; girHit: boolean | null }[];
  parSum: number;
  sumScore: number;
  sumPutts: number;
}) {
  return (
    <div className="overflow-x-auto border border-masters-green/30 mt-6">
      <table className="w-full text-xs">
        <thead className="bg-masters-green text-masters-cream uppercase tracking-widest">
          <tr>
            <th className="px-2 py-2 text-left">{label}</th>
            {rows.map((r) => (
              <th key={r.number} className="px-2 py-2">
                {r.number}
              </th>
            ))}
            <th className="px-2 py-2">Tot</th>
          </tr>
        </thead>
        <tbody>
          <tr className="bg-white">
            <td className="px-2 py-1 font-semibold">Par</td>
            {rows.map((r) => (
              <td key={r.number} className="px-2 py-1 text-center">
                {r.par}
              </td>
            ))}
            <td className="px-2 py-1 text-center font-semibold">{parSum}</td>
          </tr>
          <tr className="bg-masters-cream">
            <td className="px-2 py-1 font-semibold">Yds</td>
            {rows.map((r) => (
              <td key={r.number} className="px-2 py-1 text-center">
                {r.distance ?? "—"}
              </td>
            ))}
            <td className="px-2 py-1 text-center">—</td>
          </tr>
          <tr className="bg-white">
            <td className="px-2 py-1 font-semibold">Score</td>
            {rows.map((r) => {
              const diff = r.score - r.par;
              const cls =
                diff <= -2
                  ? "bg-masters-yellow text-masters-green-dark font-bold"
                  : diff === -1
                  ? "bg-masters-yellow/50 font-semibold"
                  : diff === 1
                  ? "bg-masters-red/20"
                  : diff >= 2
                  ? "bg-masters-red/40 font-semibold"
                  : "";
              return (
                <td key={r.number} className={`px-2 py-1 text-center ${cls}`}>
                  {r.score}
                </td>
              );
            })}
            <td className="px-2 py-1 text-center font-bold">{sumScore}</td>
          </tr>
          <tr className="bg-masters-cream">
            <td className="px-2 py-1 font-semibold">Putts</td>
            {rows.map((r) => (
              <td key={r.number} className="px-2 py-1 text-center">
                {r.putts ?? "—"}
              </td>
            ))}
            <td className="px-2 py-1 text-center font-semibold">{sumPutts}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function SmallStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border border-masters-green/30 p-3">
      <p className="font-serif text-2xl text-masters-green">{value}</p>
      <p className="text-xs uppercase tracking-widest opacity-70 mt-1">{label}</p>
    </div>
  );
}
