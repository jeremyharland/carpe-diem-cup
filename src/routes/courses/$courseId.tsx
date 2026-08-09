import { createFileRoute, notFound } from "@tanstack/react-router";
import { fetchCourseDetail } from "@/server/fn/public";
import { StatTile } from "@/components/ui";

export const Route = createFileRoute("/courses/$courseId")({
  loader: ({ params }) => {
    const courseId = Number(params.courseId);
    if (!Number.isInteger(courseId)) throw notFound();
    return fetchCourseDetail({ data: { courseId } });
  },
  component: CourseDetailPage,
});

type HoleRow = {
  number: number;
  par: number;
  distance: number | null;
  rounds: number;
  avgScore: number | null;
  avgPutts: number | null;
  bestScore: number | null;
};

function CourseDetailPage() {
  const { course, holes } = Route.useLoaderData();

  const totalDistance = holes.reduce((sum, hole) => sum + (hole.distance ?? 0), 0);
  const front = holes.filter((hole) => hole.number <= 9);
  const back = holes.filter((hole) => hole.number > 9);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <p className="uppercase tracking-[0.4em] text-xs text-masters-green/70">
        {course.venueName} · {course.venueLocation}
      </p>
      <h1 className="font-serif text-4xl mt-1">{course.name}</h1>
      <div className="mt-3 grid sm:grid-cols-4 gap-3">
        <StatTile label="Par" value={course.par} />
        <StatTile label="Holes" value={course.holeCount} />
        <StatTile label="Total Yds" value={totalDistance.toLocaleString("en-AU") || "—"} />
        <StatTile label="Slope" value={course.slopeRating ?? "—"} />
      </div>

      <HoleTable label="Front 9" holes={front} />
      {back.length > 0 && <HoleTable label="Back 9" holes={back} />}
    </div>
  );
}

function HoleTable({ label, holes }: { label: string; holes: HoleRow[] }) {
  const totalPar = holes.reduce((sum, hole) => sum + hole.par, 0);
  const totalYds = holes.reduce((sum, hole) => sum + (hole.distance ?? 0), 0);

  return (
    <div className="overflow-x-auto border border-masters-green/30 mt-8">
      <table className="w-full text-xs">
        <thead className="bg-masters-green text-masters-cream uppercase tracking-widest">
          <tr>
            <th className="px-2 py-2 text-left">{label}</th>
            {holes.map((hole) => (
              <th key={hole.number} className="px-2 py-2">
                {hole.number}
              </th>
            ))}
            <th className="px-2 py-2">Tot</th>
          </tr>
        </thead>
        <tbody>
          <Row label="Par" holes={holes} cell={(hole) => hole.par} total={totalPar} />
          <Row
            label="Yds"
            shaded
            holes={holes}
            cell={(hole) => hole.distance ?? "—"}
            total={totalYds || "—"}
          />
          <Row
            label="Avg Score"
            holes={holes}
            cell={(hole) => (hole.avgScore != null ? Number(hole.avgScore).toFixed(2) : "—")}
            total="—"
          />
          <Row
            label="Avg Putts"
            shaded
            holes={holes}
            cell={(hole) => (hole.avgPutts != null ? Number(hole.avgPutts).toFixed(2) : "—")}
            total="—"
          />
          <Row label="Best" holes={holes} cell={(hole) => hole.bestScore ?? "—"} total="—" />
          <Row
            label="Rounds"
            shaded
            holes={holes}
            cell={(hole) => Number(hole.rounds)}
            total="—"
          />
        </tbody>
      </table>
    </div>
  );
}

function Row({
  label,
  holes,
  cell,
  total,
  shaded,
}: {
  label: string;
  holes: HoleRow[];
  cell: (hole: HoleRow) => string | number;
  total: string | number;
  shaded?: boolean;
}) {
  return (
    <tr className={shaded ? "bg-masters-cream" : "bg-white"}>
      <td className="px-2 py-1 font-semibold">{label}</td>
      {holes.map((hole) => (
        <td key={hole.number} className="px-2 py-1 text-center">
          {cell(hole)}
        </td>
      ))}
      <td className="px-2 py-1 text-center font-semibold">{total}</td>
    </tr>
  );
}
