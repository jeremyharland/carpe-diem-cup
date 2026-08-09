import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchCurrentLeaderboard } from "@/server/fn/public";
import { Leaderboard } from "@/components/Leaderboard";
import { PageHeading } from "@/components/ui";

export const Route = createFileRoute("/tournament/leaderboard")({
  loader: () => fetchCurrentLeaderboard(),
  component: LeaderboardPage,
});

function LeaderboardPage() {
  const { current, rows } = Route.useLoaderData();

  if (!current) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-12">
        <PageHeading title="Leaderboard" />
        <p className="mt-8 italic opacity-70">No active tournament.</p>
        <Link to="/past" className="text-masters-red underline mt-4 inline-block">
          See past results →
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <PageHeading
        eyebrow={`${current.events.year} — ${current.venues?.name ?? ""}`}
        title={`${current.events.name} — Leaderboard`}
      />
      <div className="mt-8">
        <Leaderboard rows={rows} />
      </div>
    </div>
  );
}
