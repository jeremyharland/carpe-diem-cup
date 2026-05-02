import Link from "next/link";
import { getCurrentEvent, getEventLeaderboard } from "@/lib/queries";
import { Leaderboard } from "@/components/Leaderboard";

export default async function LeaderboardPage() {
  const current = await getCurrentEvent();
  if (!current) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="font-serif text-4xl border-b-2 border-masters-green pb-3">Leaderboard</h1>
        <p className="mt-8 italic opacity-70">No active tournament.</p>
        <Link href="/past" className="text-masters-red underline mt-4 inline-block">
          See past results →
        </Link>
      </div>
    );
  }
  const rows = await getEventLeaderboard(current.events.id);
  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <p className="uppercase tracking-[0.4em] text-xs text-masters-green/70">
        {current.events.year} — {current.venues?.name}
      </p>
      <h1 className="font-serif text-4xl border-b-2 border-masters-green pb-3 mt-1">
        {current.events.name} — Leaderboard
      </h1>
      <div className="mt-8">
        <Leaderboard rows={rows} />
      </div>
    </div>
  );
}
