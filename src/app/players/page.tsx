import Link from "next/link";
import { getAllPlayers } from "@/lib/queries";

export default async function PlayersPage() {
  const players = await getAllPlayers();
  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="font-serif text-4xl border-b-2 border-masters-green pb-3">Players</h1>
      <p className="mt-4 italic">The men and women of the Carpe Diem Cup field.</p>

      <ul className="mt-8 grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        {players.map((p) => (
          <li key={p.id}>
            <Link
              href={`/players/${p.slug}`}
              className="block border border-masters-green/30 px-4 py-3 hover:bg-masters-green hover:text-masters-cream transition"
            >
              <p className="font-serif text-lg">
                {p.firstName} {p.lastName}
              </p>
              <p className="text-xs uppercase tracking-widest opacity-70">
                {p.country} · HCP {p.handicap}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
