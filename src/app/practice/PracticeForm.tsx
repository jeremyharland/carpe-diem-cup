"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

type Course = { id: number; name: string; par: number; venueName: string | null };
type Hole = { id: number; number: number; par: number; distance: number | null };

async function fetchCourses(): Promise<Course[]> {
  const r = await fetch("/api/courses");
  if (!r.ok) throw new Error("Failed to load courses");
  return (await r.json()).courses;
}

async function fetchHoles(courseId: number): Promise<Hole[]> {
  const r = await fetch(`/api/courses/${courseId}/holes`);
  if (!r.ok) throw new Error("Failed to load holes");
  return (await r.json()).holes;
}

type PracticeRound = {
  id: number;
  totalScore: number;
  playedAt: string;
  notes: string | null;
  courseId: number;
};

async function fetchMyRounds(): Promise<PracticeRound[]> {
  const r = await fetch("/api/practice");
  if (!r.ok) throw new Error("Failed to load rounds");
  return (await r.json()).rounds;
}

type HoleEntry = {
  holeId: number;
  number: number;
  par: number;
  score: number | "";
  putts: number | "";
  fairwayHit: boolean;
  girHit: boolean;
};

async function postRound(input: {
  courseId: number;
  totalScore?: number;
  playedAt: string;
  notes?: string;
  holes?: { holeId: number; score: number; putts?: number; fairwayHit?: boolean; girHit?: boolean }[];
}) {
  const r = await fetch("/api/practice", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    throw new Error(j.message ?? j.error ?? "Save failed");
  }
  return r.json();
}

export function PracticeForm() {
  const qc = useQueryClient();
  const courses = useQuery({ queryKey: ["courses"], queryFn: fetchCourses });
  const myRounds = useQuery({ queryKey: ["practice"], queryFn: fetchMyRounds });

  const [courseId, setCourseId] = useState<number | "">("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [mode, setMode] = useState<"total" | "scorecard">("scorecard");
  const [totalOnly, setTotalOnly] = useState<number | "">("");

  const holesQ = useQuery({
    queryKey: ["holes", courseId],
    queryFn: () => fetchHoles(Number(courseId)),
    enabled: typeof courseId === "number" && courseId > 0,
  });

  const [entries, setEntries] = useState<HoleEntry[]>([]);
  useEffect(() => {
    if (mode !== "scorecard" || !holesQ.data) return;
    setEntries(
      holesQ.data.map((h) => ({
        holeId: h.id,
        number: h.number,
        par: h.par,
        score: h.par,
        putts: 2,
        fairwayHit: false,
        girHit: false,
      })),
    );
  }, [holesQ.data, mode]);

  const totalFromEntries = entries.reduce((s, e) => s + (Number(e.score) || 0), 0);
  const puttsTotal = entries.reduce((s, e) => s + (Number(e.putts) || 0), 0);

  const mutation = useMutation({
    mutationFn: postRound,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["practice"] });
      setNotes("");
      setTotalOnly("");
    },
  });

  function setEntry(i: number, patch: Partial<HoleEntry>) {
    setEntries((prev) => prev.map((e, idx) => (idx === i ? { ...e, ...patch } : e)));
  }

  return (
    <div className="space-y-8">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!courseId) return;
          if (mode === "total") {
            if (!totalOnly) return;
            mutation.mutate({
              courseId: Number(courseId),
              totalScore: Number(totalOnly),
              playedAt: new Date(date).toISOString(),
              notes: notes || undefined,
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
            if (holes.length === 0) return;
            mutation.mutate({
              courseId: Number(courseId),
              playedAt: new Date(date).toISOString(),
              notes: notes || undefined,
              holes,
            });
          }
        }}
      >
        <div className="grid sm:grid-cols-3 gap-4">
          <label className="block text-sm">
            <span className="uppercase tracking-widest text-xs">Course</span>
            <select
              required
              value={courseId}
              onChange={(e) => setCourseId(e.target.value ? Number(e.target.value) : "")}
              className="mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white"
            >
              <option value="">— select —</option>
              {courses.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.venueName ? `(${c.venueName})` : ""} — par {c.par}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="uppercase tracking-widest text-xs">Date</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white"
            />
          </label>
          <label className="block text-sm">
            <span className="uppercase tracking-widest text-xs">Entry Mode</span>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as "total" | "scorecard")}
              className="mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white"
            >
              <option value="scorecard">Hole-by-hole</option>
              <option value="total">Total score only</option>
            </select>
          </label>
        </div>

        {mode === "total" && (
          <label className="block text-sm">
            <span className="uppercase tracking-widest text-xs">Total Score</span>
            <input
              type="number"
              min={18}
              max={200}
              required
              value={totalOnly}
              onChange={(e) => setTotalOnly(e.target.value ? Number(e.target.value) : "")}
              className="mt-1 block w-full max-w-xs border border-masters-green/40 px-3 py-2 bg-white"
            />
          </label>
        )}

        {mode === "scorecard" && courseId && (
          <div className="overflow-x-auto border border-masters-green/30">
            {holesQ.isLoading && <p className="p-3 text-sm">Loading holes…</p>}
            {holesQ.data && holesQ.data.length === 0 && (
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
                  {entries.map((e, i) => {
                    const distance = holesQ.data?.find((h) => h.id === e.holeId)?.distance ?? null;
                    return (
                      <tr key={e.holeId} className={i % 2 ? "bg-masters-cream" : "bg-white"}>
                        <td className="px-2 py-1 font-semibold">{e.number}</td>
                        <td className="px-2 py-1 text-center">{e.par}</td>
                        <td className="px-2 py-1 text-center">{distance ?? "—"}</td>
                        <td className="px-2 py-1 text-center">
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={e.score}
                            onChange={(ev) =>
                              setEntry(i, {
                                score: ev.target.value ? Number(ev.target.value) : "",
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
                            value={e.putts}
                            onChange={(ev) =>
                              setEntry(i, {
                                putts: ev.target.value ? Number(ev.target.value) : "",
                              })
                            }
                            className="w-14 border border-masters-green/40 px-1 py-0.5 text-center bg-white"
                          />
                        </td>
                        <td className="px-2 py-1 text-center">
                          <input
                            type="checkbox"
                            checked={e.fairwayHit}
                            onChange={(ev) => setEntry(i, { fairwayHit: ev.target.checked })}
                          />
                        </td>
                        <td className="px-2 py-1 text-center">
                          <input
                            type="checkbox"
                            checked={e.girHit}
                            onChange={(ev) => setEntry(i, { girHit: ev.target.checked })}
                          />
                        </td>
                      </tr>
                    );
                  })}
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

        <label className="block text-sm">
          <span className="uppercase tracking-widest text-xs">Notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white"
            placeholder="Two-putted everything. Lost three balls in the dam."
          />
        </label>

        {mutation.error && (
          <p className="text-masters-red text-sm">{(mutation.error as Error).message}</p>
        )}

        <button
          type="submit"
          disabled={mutation.isPending}
          className="bg-masters-green text-masters-cream px-5 py-3 uppercase tracking-widest text-sm hover:bg-masters-green-dark disabled:opacity-50"
        >
          {mutation.isPending ? "Saving..." : "Save Round"}
        </button>
        {mutation.isSuccess && <p className="text-masters-green text-sm">Round logged.</p>}
      </form>

      <section>
        <h2 className="font-serif text-2xl border-b border-masters-green/40 pb-2">My Rounds</h2>
        {myRounds.isLoading && <p className="mt-3 text-sm">Loading…</p>}
        {myRounds.data && myRounds.data.length === 0 && (
          <p className="mt-3 italic opacity-70 text-sm">Nothing logged yet.</p>
        )}
        <ul className="mt-3 space-y-2 text-sm">
          {myRounds.data?.map((r) => (
            <li
              key={r.id}
              className="flex justify-between border-b border-masters-green/15 pb-1"
            >
              <span>{new Date(r.playedAt).toLocaleDateString("en-AU")}</span>
              <span className="font-mono">{r.totalScore}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
