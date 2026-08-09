import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchCurrentEvent } from "@/server/fn/public";
import { auDate, PageHeading } from "@/components/ui";

export const Route = createFileRoute("/tournament/")({
  loader: () => fetchCurrentEvent(),
  component: TournamentPage,
});

function TournamentPage() {
  const current = Route.useLoaderData();

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <PageHeading title="The Tournament" />

      {current ? (
        <div className="mt-8 grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            <p className="uppercase tracking-widest text-sm text-masters-green/70">
              {current.events.year} — {current.venues?.name}
            </p>
            <h2 className="font-serif text-3xl">{current.events.name}</h2>
            <p>
              The {current.events.year} Carpe Diem Cup tees off{" "}
              {auDate(current.events.scheduleDate, {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
              . Australia&rsquo;s finest gather to contend for the famed Green Jacket.
            </p>
            <p className="italic">&ldquo;In the spirit of the day — we seize it.&rdquo;</p>

            <Link
              to="/tournament/leaderboard"
              className="inline-block mt-4 bg-masters-green text-masters-cream px-5 py-3 uppercase tracking-widest text-sm hover:bg-masters-green-dark"
            >
              View Leaderboard
            </Link>
          </div>
          <aside className="bg-masters-green text-masters-cream p-6">
            <h3 className="font-serif text-xl border-b border-masters-yellow/50 pb-2 mb-3">
              At a Glance
            </h3>
            <dl className="space-y-2 text-sm">
              <Detail label="Venue" value={current.venues?.name ?? "—"} />
              <Detail label="Location" value={current.venues?.location ?? "—"} />
              <Detail label="Date" value={auDate(current.events.scheduleDate)} />
              <Detail label="Format" value="72-hole stroke play" />
            </dl>
          </aside>
        </div>
      ) : (
        <p className="mt-8 italic opacity-70">No tournament currently scheduled.</p>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="uppercase tracking-widest opacity-70">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
