import { useState } from "react";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createResult, deleteResult, fetchAdminResults } from "@/server/fn/admin";
import {
  money,
  PageHeading,
  PrimaryButton,
  SectionHeading,
  SelectField,
  TextInput,
  toPar,
} from "@/components/ui";

export const Route = createFileRoute("/admin/results")({
  validateSearch: z.object({ eventId: z.number().int().positive().optional() }),
  loaderDeps: ({ search }) => ({ eventId: search.eventId ?? 0 }),
  loader: ({ deps }) => fetchAdminResults({ data: { eventId: deps.eventId } }),
  component: AdminResultsPage,
});

function AdminResultsPage() {
  const router = useRouter();
  const navigate = useNavigate({ from: Route.fullPath });
  const { editions, playerOptions, eventId, standings } = Route.useLoaderData();
  const add = useServerFn(createResult);
  const remove = useServerFn(deleteResult);

  const [form, setForm] = useState({
    playerId: 0,
    position: 1,
    totalScore: 280,
    toPar: -8,
    earnings: 0,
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
      <PageHeading title="Record Results" lede="Final standings drive leaderboards and the honour roll." />
      {error && <p className="mt-4 text-masters-red text-sm">{error}</p>}

      <div className="mt-6 max-w-sm">
        <SelectField
          label="Edition"
          value={eventId ?? ""}
          onChange={(value) => navigate({ search: { eventId: Number(value) } })}
        >
          {editions.map((edition) => (
            <option key={edition.id} value={edition.id}>
              {edition.year} — {edition.name}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="mt-8 grid md:grid-cols-2 gap-10 items-start">
        <section>
          <SectionHeading>Recorded standings</SectionHeading>
          {standings.length === 0 ? (
            <p className="mt-3 text-sm italic opacity-70">None yet.</p>
          ) : (
            <ul className="mt-3 text-sm">
              {standings.map((row) => (
                <li
                  key={row.id}
                  className="flex justify-between items-center border-b border-masters-green/15 py-1"
                >
                  <span>
                    {row.position}. {row.firstName} {row.lastName} — {row.totalScore} (
                    {toPar(row.toPar)}) · {money(row.earnings)}
                  </span>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => run(() => remove({ data: { id: row.id } }))}
                    className="text-masters-red underline text-xs uppercase tracking-widest disabled:opacity-50"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <form
          className="space-y-4 border border-masters-green/30 p-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (!eventId || !form.playerId) {
              setError("Pick an edition and a player.");
              return;
            }
            void run(() =>
              add({
                data: {
                  eventId,
                  playerId: form.playerId,
                  position: form.position,
                  totalScore: form.totalScore,
                  toPar: form.toPar,
                  earnings: form.earnings || null,
                },
              }),
            );
          }}
        >
          <h2 className="font-serif text-xl">Add Standing</h2>
          <SelectField
            label="Player"
            value={form.playerId}
            onChange={(value) => setForm({ ...form, playerId: Number(value) })}
          >
            <option value={0}>— select —</option>
            {playerOptions.map((player) => (
              <option key={player.id} value={player.id}>
                {player.firstName} {player.lastName}
              </option>
            ))}
          </SelectField>
          <div className="grid sm:grid-cols-2 gap-4">
            <TextInput
              label="Position"
              type="number"
              value={String(form.position)}
              onChange={(value) => setForm({ ...form, position: Number(value) })}
            />
            <TextInput
              label="Total score"
              type="number"
              value={String(form.totalScore)}
              onChange={(value) => setForm({ ...form, totalScore: Number(value) })}
            />
            <TextInput
              label="To par"
              type="number"
              value={String(form.toPar)}
              onChange={(value) => setForm({ ...form, toPar: Number(value) })}
            />
            <TextInput
              label="Earnings (AUD)"
              type="number"
              value={String(form.earnings)}
              onChange={(value) => setForm({ ...form, earnings: Number(value) })}
            />
          </div>
          <PrimaryButton type="submit" disabled={pending || editions.length === 0}>
            {pending ? "…" : "Add"}
          </PrimaryButton>
        </form>
      </div>
    </div>
  );
}
