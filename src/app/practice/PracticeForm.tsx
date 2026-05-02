"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

type Course = { id: number; name: string; par: number; venueName: string | null };

async function fetchCourses(): Promise<Course[]> {
  const r = await fetch("/api/courses");
  if (!r.ok) throw new Error("Failed to load courses");
  const j = await r.json();
  return j.courses;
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
  const j = await r.json();
  return j.rounds;
}

async function postRound(input: {
  courseId: number;
  totalScore: number;
  playedAt: string;
  notes?: string;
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
  const [score, setScore] = useState<number | "">("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");

  const mutation = useMutation({
    mutationFn: postRound,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["practice"] });
      setScore("");
      setNotes("");
    },
  });

  return (
    <div className="grid md:grid-cols-2 gap-10">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!courseId || !score) return;
          mutation.mutate({
            courseId: Number(courseId),
            totalScore: Number(score),
            playedAt: new Date(date).toISOString(),
            notes: notes || undefined,
          });
        }}
      >
        <label className="block text-sm">
          <span className="uppercase tracking-widest text-xs">Course</span>
          <select
            required
            value={courseId}
            onChange={(e) => setCourseId(e.target.value ? Number(e.target.value) : "")}
            className="mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white"
          >
            <option value="">— select course —</option>
            {courses.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.venueName ? `(${c.venueName})` : ""} — par {c.par}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="uppercase tracking-widest text-xs">Total Score</span>
          <input
            type="number"
            min={18}
            max={200}
            required
            value={score}
            onChange={(e) => setScore(e.target.value ? Number(e.target.value) : "")}
            className="mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white"
          />
        </label>
        <label className="block text-sm">
          <span className="uppercase tracking-widest text-xs">Date Played</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white"
          />
        </label>
        <label className="block text-sm">
          <span className="uppercase tracking-widest text-xs">Notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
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
        {mutation.isSuccess && (
          <p className="text-masters-green text-sm">Round logged.</p>
        )}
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
