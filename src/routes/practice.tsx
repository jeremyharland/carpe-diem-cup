import { useState } from "react";
import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  fetchCourseHoles,
  fetchPracticeContext,
  logPracticeRound,
} from "@/server/fn/practice";
import {
  auDate,
  PageHeading,
  PrimaryButton,
  SectionHeading,
  SelectField,
  TextArea,
  TextInput,
} from "@/components/ui";

export const Route = createFileRoute("/practice")({
  beforeLoad: ({ context, location }) => {
    if (!context.viewer) {
      throw redirect({ to: "/sign-in", search: { redirect: location.href } });
    }
  },
  loader: () => fetchPracticeContext(),
  component: PracticePage,
});

type HoleEntry = {
  holeId: number;
  number: number;
  par: number;
  distance: number | null;
  score: number | "";
  putts: number | "";
  fairwayHit: boolean;
  girHit: boolean;
};

function PracticePage() {
  const router = useRouter();
  const { player, courses, rounds } = Route.useLoaderData();
  const saveRound = useServerFn(logPracticeRound);
  const loadHoles = useServerFn(fetchCourseHoles);

  const [courseId, setCourseId] = useState<number | "">("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [mode, setMode] = useState<"total" | "scorecard">("scorecard");
  const [totalOnly, setTotalOnly] = useState<number | "">("");
  const [entries, setEntries] = useState<HoleEntry[]>([]);
  const [loadingHoles, setLoadingHoles] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  /** Blank scorecard for the chosen course, pre-filled with pars. */
  async function loadScorecard(nextCourseId: number | "", nextMode: typeof mode) {
    if (nextMode !== "scorecard" || typeof nextCourseId !== "number") {
      setEntries([]);
      return;
    }
    setLoadingHoles(true);
    try {
      const holes = await loadHoles({ data: { courseId: nextCourseId } });
      setEntries(
        holes.map((hole) => ({
          holeId: hole.id,
          number: hole.number,
          par: hole.par,
          distance: hole.distance,
          score: hole.par,
          putts: 2,
          fairwayHit: false,
          girHit: false,
        })),
      );
    } catch (err) {
      setEntries([]);
      setError(err instanceof Error ? err.message : "Could not load holes");
    } finally {
      setLoadingHoles(false);
    }
  }

  const totalFromEntries = entries.reduce((sum, e) => sum + (Number(e.score) || 0), 0);
  const puttsTotal = entries.reduce((sum, e) => sum + (Number(e.putts) || 0), 0);

  function patchEntry(index: number, patch: Partial<HoleEntry>) {
    setEntries((prev) => prev.map((e, i) => (i === index ? { ...e, ...patch } : e)));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (typeof courseId !== "number") return;
    setError(null);
    setSaved(false);
    setPending(true);
    try {
      if (mode === "total") {
        if (!totalOnly) throw new Error("Enter a total score.");
        await saveRound({
          data: {
            courseId,
            totalScore: Number(totalOnly),
            playedAt: new Date(date).toISOString(),
            notes: notes || undefined,
          },
        });
      } else {
        const holes = entries
          .filter((e) => e.score !== "")
          .map((e) => ({
            holeId: e.holeId,
            score: Number(e.score),
            putts: e.putts === "" ? undefined : Number(e.putts),
            fairwayHit: e.fairwayHit,
            girHit: e.girHit,
          }));
        if (holes.length === 0) throw new Error("Enter at least one hole score.");
        await saveRound({
          data: {
            courseId,
            playedAt: new Date(date).toISOString(),
            notes: notes || undefined,
            holes,
          },
        });
      }
      setNotes("");
      setTotalOnly("");
      setSaved(true);
      await router.invalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <PageHeading
        title="Practice Log"
        lede="Track your rounds outside the Cup. Logged rounds appear on your player profile."
      />

      {!player && (
        <p className="mt-6 border border-masters-red/40 bg-masters-red/5 px-4 py-3 text-sm">
          Your account isn&rsquo;t linked to a player profile yet, so rounds can&rsquo;t be
          saved. Ask an admin to link you under <em>Admin → Manage Users</em>.
        </p>
      )}

      <form className="mt-8 space-y-4" onSubmit={submit}>
        <div className="grid sm:grid-cols-3 gap-4">
          <SelectField
            label="Course"
            value={courseId}
            onChange={(value) => {
              const next = value ? Number(value) : "";
              setCourseId(next);
              void loadScorecard(next, mode);
            }}
          >
            <option value="">— select —</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name}
                {course.venueName ? ` (${course.venueName})` : ""} — par {course.par}
              </option>
            ))}
          </SelectField>
          <TextInput label="Date" type="date" value={date} onChange={setDate} />
          <SelectField
            label="Entry Mode"
            value={mode}
            onChange={(value) => {
              const next = value as "total" | "scorecard";
              setMode(next);
              void loadScorecard(courseId, next);
            }}
          >
            <option value="scorecard">Hole-by-hole</option>
            <option value="total">Total score only</option>
          </SelectField>
        </div>

        {mode === "total" && (
          <div className="max-w-xs">
            <TextInput
              label="Total Score"
              type="number"
              min={18}
              max={200}
              value={String(totalOnly)}
              onChange={(value) => setTotalOnly(value ? Number(value) : "")}
            />
          </div>
        )}

        {mode === "scorecard" && typeof courseId === "number" && (
          <div className="overflow-x-auto border border-masters-green/30">
            {loadingHoles && <p className="p-3 text-sm">Loading holes…</p>}
            {!loadingHoles && entries.length === 0 && (
              <p className="p-3 text-sm italic">No holes recorded for this course.</p>
            )}
            {entries.length > 0 && (
              <table className="w-full text-xs">
                <thead className="bg-masters-green text-masters-cream uppercase tracking-widest">
                  <tr>
                    <th className="px-2 py-2 text-left">Hole</th>
                    <th className="px-2 py-2">Par</th>
                    <th className="px-2 py-2">Yds</th>
                    <th className="px-2 py-2">Score</th>
                    <th className="px-2 py-2">Putts</th>
                    <th className="px-2 py-2">Fairway</th>
                    <th className="px-2 py-2">GIR</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry, index) => (
                    <tr
                      key={entry.holeId}
                      className={index % 2 ? "bg-masters-cream" : "bg-white"}
                    >
                      <td className="px-2 py-1 font-semibold">{entry.number}</td>
                      <td className="px-2 py-1 text-center">{entry.par}</td>
                      <td className="px-2 py-1 text-center">{entry.distance ?? "—"}</td>
                      <td className="px-2 py-1 text-center">
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={entry.score}
                          onChange={(e) =>
                            patchEntry(index, {
                              score: e.target.value ? Number(e.target.value) : "",
                            })
                          }
                          className="w-14 border border-masters-green/40 px-1 py-0.5 text-center bg-white"
                        />
                      </td>
                      <td className="px-2 py-1 text-center">
                        <input
                          type="number"
                          min={0}
                          max={15}
                          value={entry.putts}
                          onChange={(e) =>
                            patchEntry(index, {
                              putts: e.target.value ? Number(e.target.value) : "",
                            })
                          }
                          className="w-14 border border-masters-green/40 px-1 py-0.5 text-center bg-white"
                        />
                      </td>
                      <td className="px-2 py-1 text-center">
                        <input
                          type="checkbox"
                          checked={entry.fairwayHit}
                          onChange={(e) => patchEntry(index, { fairwayHit: e.target.checked })}
                        />
                      </td>
                      <td className="px-2 py-1 text-center">
                        <input
                          type="checkbox"
                          checked={entry.girHit}
                          onChange={(e) => patchEntry(index, { girHit: e.target.checked })}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-masters-green/10 font-semibold">
                  <tr>
                    <td className="px-2 py-2" colSpan={3}>
                      Totals
                    </td>
                    <td className="px-2 py-2 text-center">{totalFromEntries}</td>
                    <td className="px-2 py-2 text-center">{puttsTotal}</td>
                    <td className="px-2 py-2 text-center">
                      {entries.filter((e) => e.fairwayHit).length}
                    </td>
                    <td className="px-2 py-2 text-center">
                      {entries.filter((e) => e.girHit).length}
                    </td>
                  </tr>
                </tfoot>
              </table>
            )}
          </div>
        )}

        <TextArea
          label="Notes"
          rows={2}
          value={notes}
          onChange={setNotes}
          placeholder="Two-putted everything. Lost three balls in the dam."
        />

        {error && <p className="text-masters-red text-sm">{error}</p>}
        {saved && <p className="text-masters-green text-sm">Round logged.</p>}

        <PrimaryButton type="submit" disabled={pending || !player}>
          {pending ? "Saving…" : "Save Round"}
        </PrimaryButton>
      </form>

      <section className="mt-12">
        <SectionHeading>My Rounds</SectionHeading>
        {rounds.length === 0 ? (
          <p className="mt-3 italic opacity-70 text-sm">Nothing logged yet.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {rounds.map((round) => (
              <li
                key={round.id}
                className="flex justify-between border-b border-masters-green/15 pb-1"
              >
                <span>
                  {player ? (
                    <Link
                      to="/players/$slug/rounds/$roundId"
                      params={{ slug: player.slug, roundId: String(round.id) }}
                      className="underline hover:text-masters-red"
                    >
                      {auDate(round.playedAt)}
                    </Link>
                  ) : (
                    auDate(round.playedAt)
                  )}
                  {round.notes && <span className="ml-3 italic opacity-70">— {round.notes}</span>}
                </span>
                <span className="font-mono">{round.totalScore}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
