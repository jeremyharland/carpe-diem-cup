import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchEditions } from "@/server/fn/public";
import { PageHeading } from "@/components/ui";

export const Route = createFileRoute("/past/")({
  loader: () => fetchEditions(),
  component: PastCupsPage,
});

function PastCupsPage() {
  const editions = Route.useLoaderData();

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <PageHeading
        title="Past Cups"
        lede="Champions of the Green Jacket through the years."
      />
      <ul className="mt-8 grid sm:grid-cols-2 md:grid-cols-3 gap-5">
        {editions.map((edition) => (
          <li key={edition.id}>
            <Link
              to="/past/$year"
              params={{ year: String(edition.year) }}
              className="block border border-masters-green/30 px-5 py-6 hover:bg-masters-green hover:text-masters-cream transition"
            >
              <p className="font-serif text-2xl">{edition.year}</p>
              <p className="text-sm">{edition.venueName}</p>
              {edition.isCurrent && (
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
