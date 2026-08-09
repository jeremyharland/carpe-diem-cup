import { createFileRoute, notFound } from "@tanstack/react-router";
import { fetchEditionByYear } from "@/server/fn/public";
import { Leaderboard } from "@/components/Leaderboard";
import { auDate, PageHeading } from "@/components/ui";

export const Route = createFileRoute("/past/$year")({
  loader: ({ params }) => {
    const year = Number(params.year);
    if (!Number.isInteger(year)) throw notFound();
    return fetchEditionByYear({ data: { year } });
  },
  component: PastYearPage,
});

function PastYearPage() {
  const { event, rows } = Route.useLoaderData();

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <PageHeading
        eyebrow={`${event.events.year} Cup — ${event.venues?.name ?? ""}`}
        title={event.events.name}
      />
      <p className="mt-3 text-sm">Played {auDate(event.events.scheduleDate)}.</p>
      <div className="mt-8">
        <Leaderboard rows={rows} />
      </div>
    </div>
  );
}
