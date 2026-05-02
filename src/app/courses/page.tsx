import Link from "next/link";
import { getCoursesWithVenue } from "@/lib/queries";

export default async function CoursesPage() {
  const list = await getCoursesWithVenue();
  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="font-serif text-4xl border-b-2 border-masters-green pb-3">Courses</h1>
      <p className="mt-3 italic">Where the Cup is contested.</p>

      <ul className="mt-8 grid sm:grid-cols-2 md:grid-cols-3 gap-5">
        {list.map((c) => (
          <li key={c.id}>
            <Link
              href={`/courses/${c.id}`}
              className="block border border-masters-green/30 px-5 py-5 hover:bg-masters-green hover:text-masters-cream transition"
            >
              <p className="font-serif text-xl">{c.name}</p>
              <p className="text-xs uppercase tracking-widest opacity-70 mt-1">{c.venueName}</p>
              <p className="text-xs mt-2">
                Par {c.par} · {c.holeCount} holes
                {c.slopeRating ? ` · Slope ${c.slopeRating}` : ""}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
