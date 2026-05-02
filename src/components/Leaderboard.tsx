import Link from "next/link";

type Row = {
  position: number;
  totalScore: number;
  toPar: number;
  earnings: number | null;
  playerId: number;
  firstName: string;
  lastName: string;
  slug: string;
  country: string;
};

export function Leaderboard({ rows }: { rows: Row[] }) {
  if (rows.length === 0) {
    return <p className="italic opacity-70">No results recorded yet.</p>;
  }
  return (
    <div className="overflow-x-auto border border-masters-green/30">
      <table className="w-full text-sm">
        <thead className="bg-masters-green text-masters-cream uppercase tracking-widest text-xs">
          <tr>
            <th className="px-3 py-2 text-left">Pos</th>
            <th className="px-3 py-2 text-left">Player</th>
            <th className="px-3 py-2">Country</th>
            <th className="px-3 py-2 text-right">To Par</th>
            <th className="px-3 py-2 text-right">Total</th>
            <th className="px-3 py-2 text-right">Earnings</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.playerId} className={i % 2 ? "bg-masters-cream" : "bg-white"}>
              <td className="px-3 py-2 font-semibold">{r.position}</td>
              <td className="px-3 py-2">
                <Link href={`/players/${r.slug}`} className="hover:text-masters-red underline">
                  {r.firstName} {r.lastName}
                </Link>
              </td>
              <td className="px-3 py-2 text-center">{r.country}</td>
              <td className="px-3 py-2 text-right">
                {r.toPar === 0 ? "E" : r.toPar > 0 ? `+${r.toPar}` : r.toPar}
              </td>
              <td className="px-3 py-2 text-right">{r.totalScore}</td>
              <td className="px-3 py-2 text-right">
                {r.earnings ? `$${r.earnings.toLocaleString("en-AU")}` : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
