import { notFound } from "next/navigation";
import { getEventByYear, getEventLeaderboard } from "@/lib/queries";
import { Leaderboard } from "@/components/Leaderboard";

export default async function PastYearPage({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  const yearNum = Number(year);
  if (!Number.isFinite(yearNum)) notFound();

  const ev = await getEventByYear(yearNum);
  if (!ev) notFound();

  const rows = await getEventLeaderboard(ev.events.id);

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <p className="uppercase tracking-[0.4em] text-xs text-masters-green/70">
        {ev.events.year} Cup — {ev.venues?.name}
      </p>
      <h1 className="font-serif text-4xl border-b-2 border-masters-green pb-3 mt-1">
        {ev.events.name}
      </h1>
      <p className="mt-3 text-sm">
        Played{" "}
        {ev.events.scheduleDate.toLocaleDateString("en-AU", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
        .
      </p>
      <div className="mt-8">
        <Leaderboard rows={rows} />
      </div>
    </div>
  );
}
