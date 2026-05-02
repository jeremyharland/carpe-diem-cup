import Link from "next/link";
import { getCurrentEvent } from "@/lib/queries";

export default async function TournamentPage() {
    const current = await getCurrentEvent();

    return (
        <div className="max-w-5xl mx-auto px-6 py-12">
            <h1 className="font-serif text-4xl border-b-2 border-masters-green pb-3">
                The Tournament
            </h1>

            {current ? (
                <div className="mt-8 grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-4">
                        <p className="uppercase tracking-widest text-sm text-masters-green/70">
                            {current.events.year} — {current.venues?.name}
                        </p>
                        <h2 className="font-serif text-3xl">
                            {current.events.name}
                        </h2>
                        <p>
                            The {current.events.year} Carpe Diem Cup tees off{" "}
                            {current.events.scheduleDate.toLocaleDateString(
                                "en-AU",
                                {
                                    weekday: "long",
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                }
                            )}
                            . Australia&rsquo;s finest gather to contend for the
                            famed Green Jacket.
                        </p>
                        <p className="italic">
                            &ldquo;In the spirit of the day &mdash; we seize
                            it.&rdquo;
                        </p>

                        <Link
                            href="/tournament/leaderboard"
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
                            <div>
                                <dt className="uppercase tracking-widest opacity-70">
                                    Venue
                                </dt>
                                <dd>{current.venues?.name}</dd>
                            </div>
                            <div>
                                <dt className="uppercase tracking-widest opacity-70">
                                    Location
                                </dt>
                                <dd>{current.venues?.location}</dd>
                            </div>
                            <div>
                                <dt className="uppercase tracking-widest opacity-70">
                                    Date
                                </dt>
                                <dd>
                                    {current.events.scheduleDate.toLocaleDateString(
                                        "en-AU",
                                        {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        }
                                    )}
                                </dd>
                            </div>
                            <div>
                                <dt className="uppercase tracking-widest opacity-70">
                                    Format
                                </dt>
                                <dd>72-hole stroke play</dd>
                            </div>
                        </dl>
                    </aside>
                </div>
            ) : (
                <p className="mt-8 italic opacity-70">
                    No tournament currently scheduled.
                </p>
            )}
        </div>
    );
}
