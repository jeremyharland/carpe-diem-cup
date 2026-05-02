import Link from "next/link";
import { getAllEventsByYearDesc } from "@/lib/queries";

export default async function PastEventsIndex() {
    const events = await getAllEventsByYearDesc();
    return (
        <div className="max-w-5xl mx-auto px-6 py-12">
            <h1 className="font-serif text-4xl border-b-2 border-masters-green pb-3">
                Past Cups
            </h1>
            <p className="mt-4 italic">
                Champions of the Green Jacket through the years.
            </p>

            <ul className="mt-8 grid sm:grid-cols-2 md:grid-cols-3 gap-5">
                {events.map((e) => (
                    <li key={e.id}>
                        <Link
                            href={`/past/${e.year}`}
                            className="block border border-masters-green/30 px-5 py-6 hover:bg-masters-green hover:text-masters-cream transition"
                        >
                            <p className="font-serif text-2xl">{e.year}</p>
                            <p className="text-sm">{e.venueName}</p>
                            {e.isCurrent && (
                                <p className="text-xs uppercase tracking-widest text-masters-red mt-2">
                                    Current edition
                                </p>
                            )}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
