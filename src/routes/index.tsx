import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchHome } from "@/server/fn/public";

export const Route = createFileRoute("/")({
  loader: () => fetchHome(),
  component: HomePage,
});

function HomePage() {
  const { current, past } = Route.useLoaderData();

  return (
    <div>
      <section className="bg-masters-green text-masters-cream">
        <div className="max-w-6xl mx-auto px-6 py-20 text-center">
          <p className="uppercase tracking-[0.4em] text-masters-yellow text-sm">
            {current?.events.year ?? new Date().getFullYear()} Edition
          </p>
          <h2 className="font-serif text-5xl md:text-6xl mt-4">
            A Tradition Unlike Any Other.
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-lg italic">
            Held annually beneath the gum trees at{" "}
            {current?.venues?.name ?? "Royal Outback Golf Club"} — the Carpe Diem Cup is
            Australia&rsquo;s most prestigious parody major.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              to="/tournament"
              className="bg-masters-yellow text-masters-green px-6 py-3 uppercase tracking-widest text-sm font-semibold hover:opacity-90"
            >
              Tournament Info
            </Link>
            <Link
              to="/tournament/leaderboard"
              className="border border-masters-yellow text-masters-yellow px-6 py-3 uppercase tracking-widest text-sm hover:bg-masters-yellow hover:text-masters-green"
            >
              Live Leaderboard
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-10">
        <Card
          title="The Course"
          body="Eighteen of the most sun-baked, kangaroo-grazed holes in the southern hemisphere."
          to="/courses"
        />
        <Card
          title="The Champions"
          body="Honouring every man and woman who has earned the famed Green Jacket."
          to="/champions"
        />
        <Card
          title="History"
          body="Past champions, forgotten triumphs, sandbagging incidents."
          to="/past"
        />
      </section>

      <section className="bg-masters-green-dark text-masters-cream py-14">
        <div className="max-w-6xl mx-auto px-6">
          <h3 className="text-center font-serif text-3xl text-masters-yellow tracking-wider">
            Recent Cups
          </h3>
          <ul className="mt-8 grid sm:grid-cols-2 md:grid-cols-4 gap-6">
            {past.map((edition) => (
              <li key={edition.id}>
                <Link
                  to="/past/$year"
                  params={{ year: String(edition.year) }}
                  className="block border border-masters-yellow/40 px-5 py-6 hover:bg-masters-green transition"
                >
                  <p className="font-serif text-2xl text-masters-yellow">{edition.year}</p>
                  <p className="text-sm mt-1">{edition.venueName}</p>
                </Link>
              </li>
            ))}
            {past.length === 0 && (
              <li className="text-sm opacity-70">
                No prior editions yet. Check back after the inaugural Cup.
              </li>
            )}
          </ul>
          <div className="mt-8 text-center">
            <Link to="/past" className="text-masters-yellow uppercase tracking-widest text-sm">
              All editions →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Card({
  title,
  body,
  to,
}: {
  title: string;
  body: string;
  to: "/courses" | "/champions" | "/past";
}) {
  return (
    <Link to={to} className="block group">
      <h3 className="font-serif text-2xl border-b border-masters-green/30 pb-2 group-hover:text-masters-red">
        {title}
      </h3>
      <p className="mt-3 text-sm leading-relaxed">{body}</p>
      <span className="mt-4 inline-block uppercase tracking-widest text-xs">Learn more →</span>
    </Link>
  );
}
