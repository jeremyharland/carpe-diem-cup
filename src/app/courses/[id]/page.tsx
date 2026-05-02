import { notFound } from "next/navigation";
import { getCourseById, getCourseHoleStats } from "@/lib/queries";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const idNum = Number(id);
  if (!Number.isFinite(idNum)) notFound();
  const course = await getCourseById(idNum);
  if (!course) notFound();
  const holes = await getCourseHoleStats(idNum);

  const totalDistance = holes.reduce((s, h) => s + (h.distance ?? 0), 0);
  const front = holes.filter((h) => h.number <= 9);
  const back = holes.filter((h) => h.number > 9);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <p className="uppercase tracking-[0.4em] text-xs text-masters-green/70">
        {course.venueName} · {course.venueLocation}
      </p>
      <h1 className="font-serif text-4xl mt-1">{course.name}</h1>
      <div className="mt-3 grid sm:grid-cols-4 gap-3">
        <SmallStat label="Par" value={course.par} />
        <SmallStat label="Holes" value={course.holeCount} />
        <SmallStat label="Total Yds" value={totalDistance.toLocaleString("en-AU") || "—"} />
        <SmallStat label="Slope" value={course.slopeRating ?? "—"} />
      </div>

      <HoleTable label="Front 9" holes={front} />
      {back.length > 0 && <HoleTable label="Back 9" holes={back} />}
    </div>
  );
}

function HoleTable({
  label,
  holes,
}: {
  label: string;
  holes: {
    number: number;
    par: number;
    distance: number | null;
    rounds: number;
    avgScore: number | null;
    avgPutts: number | null;
    bestScore: number | null;
  }[];
}) {
  const totalPar = holes.reduce((s, h) => s + h.par, 0);
  const totalYds = holes.reduce((s, h) => s + (h.distance ?? 0), 0);
  return (
    <div className="overflow-x-auto border border-masters-green/30 mt-8">
      <table className="w-full text-xs">
        <thead className="bg-masters-green text-masters-cream uppercase tracking-widest">
          <tr>
            <th className="px-2 py-2 text-left">{label}</th>
            {holes.map((h) => (
              <th key={h.number} className="px-2 py-2">
                {h.number}
              </th>
            ))}
            <th className="px-2 py-2">Tot</th>
          </tr>
        </thead>
        <tbody>
          <tr className="bg-white">
            <td className="px-2 py-1 font-semibold">Par</td>
            {holes.map((h) => (
              <td key={h.number} className="px-2 py-1 text-center">
                {h.par}
              </td>
            ))}
            <td className="px-2 py-1 text-center font-semibold">{totalPar}</td>
          </tr>
          <tr className="bg-masters-cream">
            <td className="px-2 py-1 font-semibold">Yds</td>
            {holes.map((h) => (
              <td key={h.number} className="px-2 py-1 text-center">
                {h.distance ?? "—"}
              </td>
            ))}
            <td className="px-2 py-1 text-center">{totalYds || "—"}</td>
          </tr>
          <tr className="bg-white">
            <td className="px-2 py-1 font-semibold">Avg Score</td>
            {holes.map((h) => (
              <td key={h.number} className="px-2 py-1 text-center">
                {h.avgScore != null ? Number(h.avgScore).toFixed(2) : "—"}
              </td>
            ))}
            <td className="px-2 py-1 text-center">—</td>
          </tr>
          <tr className="bg-masters-cream">
            <td className="px-2 py-1 font-semibold">Avg Putts</td>
            {holes.map((h) => (
              <td key={h.number} className="px-2 py-1 text-center">
                {h.avgPutts != null ? Number(h.avgPutts).toFixed(2) : "—"}
              </td>
            ))}
            <td className="px-2 py-1 text-center">—</td>
          </tr>
          <tr className="bg-white">
            <td className="px-2 py-1 font-semibold">Best</td>
            {holes.map((h) => (
              <td key={h.number} className="px-2 py-1 text-center">
                {h.bestScore ?? "—"}
              </td>
            ))}
            <td className="px-2 py-1 text-center">—</td>
          </tr>
          <tr className="bg-masters-cream">
            <td className="px-2 py-1 font-semibold">Rounds</td>
            {holes.map((h) => (
              <td key={h.number} className="px-2 py-1 text-center">
                {Number(h.rounds)}
              </td>
            ))}
            <td className="px-2 py-1 text-center">—</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function SmallStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border border-masters-green/30 p-3 text-center">
      <p className="font-serif text-2xl text-masters-green">{value}</p>
      <p className="text-xs uppercase tracking-widest opacity-70 mt-1">{label}</p>
    </div>
  );
}
