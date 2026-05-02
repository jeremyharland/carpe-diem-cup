import Link from "next/link";
import { getChampionsByYear } from "@/lib/queries";

export default async function ChampionsPage() {
    const list = await getChampionsByYear();

    // Tally wins per player
    const tally = new Map<
        string,
        { slug: string; name: string; wins: number; years: number[] }
    >();
    for (const c of list) {
        const key = c.playerSlug;
        const name = `${c.firstName} ${c.lastName}`;
        const cur = tally.get(key) ?? {
            slug: c.playerSlug,
            name,
            wins: 0,
            years: [],
        };
        cur.wins += 1;
        cur.years.push(c.year);
        tally.set(key, cur);
    }
    const honorRoll = [...tally.values()].sort((a, b) => b.wins - a.wins);

    return (
        <div className="max-w-5xl mx-auto px-6 py-12">
            <h1 className="font-serif text-4xl border-b-2 border-masters-green pb-3">
                Champions
            </h1>
            <p className="mt-3 italic">
                Wearers of the famed Green Jacket. One name added each year —
                for as long as the Cup is contested.
            </p>

            <section className="mt-10">
                <h2 className="font-serif text-2xl border-b border-masters-green/40 pb-2">
                    Year by Year
                </h2>
                {list.length === 0 ? (
                    <p className="mt-3 italic opacity-70">
                        No champions recorded yet.
                    </p>
                ) : (
                    <table className="mt-4 w-full text-sm">
                        <thead className="bg-masters-green/10 uppercase tracking-widest text-xs">
                            <tr>
                                <th className="px-3 py-2 text-left">Year</th>
                                <th className="px-3 py-2 text-left">
                                    Champion
                                </th>
                                <th className="px-3 py-2 text-left">Venue</th>
                                <th className="px-3 py-2 text-right">To Par</th>
                                <th className="px-3 py-2 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {list.map((c) => (
                                <tr
                                    key={c.eventId}
                                    className="border-b border-masters-green/15"
                                >
                                    <td className="px-3 py-2 font-semibold">
                                        <Link
                                            href={`/past/${c.year}`}
                                            className="hover:text-masters-red underline"
                                        >
                                            {c.year}
                                        </Link>
                                        {c.isCurrent && (
                                            <span className="ml-2 text-[10px] uppercase tracking-widest text-masters-red">
                                                leading
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-3 py-2">
                                        <Link
                                            href={`/players/${c.playerSlug}`}
                                            className="hover:text-masters-red underline"
                                        >
                                            {c.firstName} {c.lastName}
                                        </Link>{" "}
                                        <span className="text-xs opacity-70">
                                            ({c.country})
                                        </span>
                                    </td>
                                    <td className="px-3 py-2">{c.venueName}</td>
                                    <td className="px-3 py-2 text-right">
                                        {c.toPar === 0
                                            ? "E"
                                            : c.toPar > 0
                                            ? `+${c.toPar}`
                                            : c.toPar}
                                    </td>
                                    <td className="px-3 py-2 text-right">
                                        {c.totalScore}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>

            {honorRoll.length > 0 && (
                <section className="mt-12">
                    <h2 className="font-serif text-2xl border-b border-masters-green/40 pb-2">
                        Honour Roll — Most Wins
                    </h2>
                    <ul className="mt-4 space-y-2 text-sm">
                        {honorRoll.map((h) => (
                            <li
                                key={h.slug}
                                className="flex justify-between border-b border-masters-green/15 py-1"
                            >
                                <span>
                                    <Link
                                        href={`/players/${h.slug}`}
                                        className="hover:text-masters-red underline"
                                    >
                                        {h.name}
                                    </Link>{" "}
                                    <span className="opacity-70">
                                        ({h.years.sort().join(", ")})
                                    </span>
                                </span>
                                <span className="font-semibold">
                                    {h.wins} {h.wins === 1 ? "win" : "wins"}
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
