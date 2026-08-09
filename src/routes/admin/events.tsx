import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { createEvent, fetchAdminEvents, setCurrentEvent } from "@/server/fn/admin";
import {
  auDate,
  PageHeading,
  PrimaryButton,
  SectionHeading,
  SelectField,
  TextInput,
} from "@/components/ui";

export const Route = createFileRoute("/admin/events")({
  loader: () => fetchAdminEvents(),
  component: AdminEventsPage,
});

function AdminEventsPage() {
  const router = useRouter();
  const { editions, venues } = Route.useLoaderData();
  const create = useServerFn(createEvent);
  const markCurrent = useServerFn(setCurrentEvent);

  const [form, setForm] = useState({
    name: `Carpe Diem Cup ${new Date().getFullYear()}`,
    year: new Date().getFullYear(),
    venueId: venues[0]?.id ?? 0,
    scheduleDate: new Date().toISOString().slice(0, 10),
    isCurrent: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function run(action: () => Promise<unknown>) {
    setError(null);
    setPending(true);
    try {
      await action();
      await router.invalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <PageHeading title="Manage Editions" lede="Schedule the Cup and mark which one is live." />
      {error && <p className="mt-4 text-masters-red text-sm">{error}</p>}

      <div className="mt-8 grid md:grid-cols-2 gap-10 items-start">
        <section>
          <SectionHeading>Editions</SectionHeading>
          <ul className="mt-3 text-sm">
            {editions.map((edition) => (
              <li
                key={edition.id}
                className="flex justify-between items-center gap-3 border-b border-masters-green/15 py-2"
              >
                <span>
                  <strong>{edition.year}</strong> — {edition.name}{" "}
                  <span className="opacity-60">({edition.venueName})</span>
                  <span className="block text-xs opacity-60">
                    {auDate(edition.scheduleDate)}
                  </span>
                </span>
                {edition.isCurrent ? (
                  <span className="text-xs uppercase tracking-widest text-masters-red">
                    current
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => run(() => markCurrent({ data: { id: edition.id } }))}
                    className="text-masters-red underline text-xs uppercase tracking-widest disabled:opacity-50"
                  >
                    Set current
                  </button>
                )}
              </li>
            ))}
            {editions.length === 0 && (
              <li className="italic opacity-70 py-2">No editions yet.</li>
            )}
          </ul>
        </section>

        <form
          className="space-y-4 border border-masters-green/30 p-5"
          onSubmit={(event) => {
            event.preventDefault();
            void run(() =>
              create({
                data: {
                  ...form,
                  scheduleDate: new Date(form.scheduleDate).toISOString(),
                },
              }),
            );
          }}
        >
          <h2 className="font-serif text-xl">Add Edition</h2>
          <TextInput
            label="Name"
            value={form.name}
            onChange={(value) => setForm({ ...form, name: value })}
            required
          />
          <TextInput
            label="Year"
            type="number"
            value={String(form.year)}
            onChange={(value) => setForm({ ...form, year: Number(value) })}
            required
          />
          <SelectField
            label="Venue"
            value={form.venueId}
            onChange={(value) => setForm({ ...form, venueId: Number(value) })}
          >
            {venues.map((venue) => (
              <option key={venue.id} value={venue.id}>
                {venue.name}
              </option>
            ))}
          </SelectField>
          <TextInput
            label="Schedule date"
            type="date"
            value={form.scheduleDate}
            onChange={(value) => setForm({ ...form, scheduleDate: value })}
            required
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isCurrent}
              onChange={(event) => setForm({ ...form, isCurrent: event.target.checked })}
            />
            <span>Mark as current</span>
          </label>
          <PrimaryButton type="submit" disabled={pending || venues.length === 0}>
            {pending ? "…" : "Create"}
          </PrimaryButton>
          {venues.length === 0 && (
            <p className="text-xs text-masters-red">Seed a venue before adding an edition.</p>
          )}
        </form>
      </div>
    </div>
  );
}
