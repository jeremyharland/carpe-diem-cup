import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { fetchRoundScorecard } from "@/server/fn/public";
import { auDate, StatTile, toPar } from "@/components/ui";

export const Route = createFileRoute("/players/$slug/rounds/$roundId")({
  loader: ({ params }) => {
    const roundId = Number(params.roundId);
    if (!Number.isInteger(roundId)) throw notFound();
    return fetchRoundScorecard({ data: { slug: params.slug, roundId } });
  },
  component: RoundScorecardPage,
});

type CardRow = {
  number: number;
  par: number;
  distance: number | null;
  score: number;
  putts: number | null;
  fairwayHit: boolean | null;
  girHit: boolean | null;
};

function RoundScorecardPage() {
  const { player, round, card } = Route.useLoaderData();

  const front = card.filter((hole) => hole.number <= 9);
  const back = card.filter((hole) => hole.number > 9);
  const sum = (rows: CardRow[], key: "score" | "putts") =>
    rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);
  const parSum = (rows: CardRow[]) => rows.reduce((total, row) => total + row.par, 0);

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <p className="uppercase tracking-[0.4em] text-xs text-masters-green/70">
        <Link to="/players/$slug" params={{ slug: player.slug }} className="underline">
          {player.firstName} {player.lastName}
        </Link>{" "}
        — Scorecard
      </p>
      <h1 className="font-serif text-3xl mt-1">
        {round.courseName}
        <span className="text-base opacity-70 ml-3">{auDate(round.playedAt)}</span>
      </h1>
      <p className="text-sm mt-1">
        {round.venueName} · Par {round.coursePar} ·{" "}
        {round.isPractice ? "Practice round" : "Tournament round"}
      </p>
      {round.notes && <p className="italic mt-2 text-sm">&ldquo;{round.notes}&rdquo;</p>}

      {card.length === 0 ? (
        <p className="mt-8 italic opacity-70">
          No hole-by-hole scores recorded for this round (total only: {round.totalScore}).
        </p>
      ) : (
        <>
          <Scorecard
            label="Front 9"
            rows={front}
            parSum={parSum(front)}
            sumScore={sum(front, "score")}
            sumPutts={sum(front, "putts")}
          />
          {back.length > 0 && (
            <Scorecard
              label="Back 9"
              rows={back}
              parSum={parSum(back)}
              sumScore={sum(back, "score")}
              sumPutts={sum(back, "putts")}
            />
          )}
          <div className="mt-6 grid sm:grid-cols-4 gap-3">
            <StatTile label="Total" value={round.totalScore} />
            <StatTile label="To Par" value={toPar(round.totalScore - round.coursePar)} />
            <StatTile label="Total Putts" value={sum(card, "putts")} />
            <StatTile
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
  rows: CardRow[];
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
            {rows.map((row) => (
              <th key={row.number} className="px-2 py-2">
                {row.number}
              </th>
            ))}
            <th className="px-2 py-2">Tot</th>
          </tr>
        </thead>
        <tbody>
          <tr className="bg-white">
            <td className="px-2 py-1 font-semibold">Par</td>
            {rows.map((row) => (
              <td key={row.number} className="px-2 py-1 text-center">
                {row.par}
              </td>
            ))}
            <td className="px-2 py-1 text-center font-semibold">{parSum}</td>
          </tr>
          <tr className="bg-masters-cream">
            <td className="px-2 py-1 font-semibold">Yds</td>
            {rows.map((row) => (
              <td key={row.number} className="px-2 py-1 text-center">
                {row.distance ?? "—"}
              </td>
            ))}
            <td className="px-2 py-1 text-center">—</td>
          </tr>
          <tr className="bg-white">
            <td className="px-2 py-1 font-semibold">Score</td>
            {rows.map((row) => {
              const diff = row.score - row.par;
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
                <td key={row.number} className={`px-2 py-1 text-center ${cls}`}>
                  {row.score}
                </td>
              );
            })}
            <td className="px-2 py-1 text-center font-bold">{sumScore}</td>
          </tr>
          <tr className="bg-masters-cream">
            <td className="px-2 py-1 font-semibold">Putts</td>
            {rows.map((row) => (
              <td key={row.number} className="px-2 py-1 text-center">
                {row.putts ?? "—"}
              </td>
            ))}
            <td className="px-2 py-1 text-center font-semibold">{sumPutts}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
