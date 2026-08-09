import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchChampions } from "@/server/fn/public";
import { PageHeading, SectionHeading, toPar } from "@/components/ui";

export const Route = createFileRoute("/champions")({
  loader: () => fetchChampions(),
  component: ChampionsPage,
});

function ChampionsPage() {
  const champions = Route.useLoaderData();

  const tally = new Map<string, { slug: string; name: string; wins: number; years: number[] }>();
  for (const champion of champions) {
    const entry = tally.get(champion.playerSlug) ?? {
      slug: champion.playerSlug,
      name: `${champion.firstName} ${champion.lastName}`,
      wins: 0,
      years: [] as number[],
    };
    entry.wins += 1;
    entry.years.push(champion.year);
    tally.set(champion.playerSlug, entry);
  }
  const honourRoll = [...tally.values()].sort((a, b) => b.wins - a.wins);

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <PageHeading
        title="Champions"
        lede="Wearers of the famed Green Jacket. One name added each year — for as long as the Cup is contested."
      />

      <section className="mt-10">
        <SectionHeading>Year by Year</SectionHeading>
        {champions.length === 0 ? (
          <p className="mt-3 italic opacity-70">No champions recorded yet.</p>
        ) : (
          <table className="mt-4 w-full text-sm">
            <thead className="bg-masters-green/10 uppercase tracking-widest text-xs">
              <tr>
                <th className="px-3 py-2 text-left">Year</th>
                <th className="px-3 py-2 text-left">Champion</th>
                <th className="px-3 py-2 text-left">Venue</th>
                <th className="px-3 py-2 text-right">To Par</th>
                <th className="px-3 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {champions.map((champion) => (
                <tr key={champion.eventId} className="border-b border-masters-green/15">
                  <td className="px-3 py-2 font-semibold">
                    <Link
                      to="/past/$year"
                      params={{ year: String(champion.year) }}
                      className="hover:text-masters-red underline"
                    >
                      {champion.year}
                    </Link>
                    {champion.isCurrent && (
                      <span className="ml-2 text-[10px] uppercase tracking-widest text-masters-red">
                        leading
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <Link
                      to="/players/$slug"
                      params={{ slug: champion.playerSlug }}
                      className="hover:text-masters-red underline"
                    >
                      {champion.firstName} {champion.lastName}
                    </Link>{" "}
                    <span className="text-xs opacity-70">({champion.country})</span>
                  </td>
                  <td className="px-3 py-2">{champion.venueName}</td>
                  <td className="px-3 py-2 text-right">{toPar(champion.toPar)}</td>
                  <td className="px-3 py-2 text-right">{champion.totalScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {honourRoll.length > 0 && (
        <section className="mt-12">
          <SectionHeading>Honour Roll — Most Wins</SectionHeading>
          <ul className="mt-4 space-y-2 text-sm">
            {honourRoll.map((entry) => (
              <li
                key={entry.slug}
                className="flex justify-between border-b border-masters-green/15 py-1"
              >
                <span>
                  <Link
                    to="/players/$slug"
                    params={{ slug: entry.slug }}
                    className="hover:text-masters-red underline"
                  >
                    {entry.name}
                  </Link>{" "}
                  <span className="opacity-70">({entry.years.sort().join(", ")})</span>
                </span>
                <span className="font-semibold">
                  {entry.wins} {entry.wins === 1 ? "win" : "wins"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
