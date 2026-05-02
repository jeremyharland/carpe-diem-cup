"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useRouter } from "next/navigation";

type EventOpt = { id: number; name: string; year: number };
type PlayerOpt = { id: number; firstName: string; lastName: string };
type Result = {
  id: number;
  position: number;
  totalScore: number;
  toPar: number;
  earnings: number | null;
  playerId: number;
};

async function fetchResults(eventId: number): Promise<Result[]> {
  const r = await fetch(`/api/admin/results?eventId=${eventId}`);
  if (!r.ok) throw new Error("load failed");
  return (await r.json()).results;
}

async function postResult(input: {
  eventId: number;
  playerId: number;
  position: number;
  totalScore: number;
  toPar: number;
  earnings?: number;
}) {
  const r = await fetch("/api/admin/results", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message ?? "Save failed");
  return r.json();
}

async function deleteResult(id: number) {
  const r = await fetch(`/api/admin/results/${id}`, { method: "DELETE" });
  if (!r.ok) throw new Error("delete failed");
  return r.json();
}

export function ResultsAdmin({ events, players }: { events: EventOpt[]; players: PlayerOpt[] }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [eventId, setEventId] = useState<number>(events[0]?.id ?? 0);
  const results = useQuery({
    queryKey: ["admin", "results", eventId],
    queryFn: () => fetchResults(eventId),
    enabled: !!eventId,
  });

  const [form, setForm] = useState({
    playerId: 0,
    position: 1,
    totalScore: 280,
    toPar: -8,
    earnings: 0,
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "results", eventId] });
    router.refresh();
  };

  const create = useMutation({ mutationFn: postResult, onSuccess: refresh });
  const del = useMutation({ mutationFn: deleteResult, onSuccess: refresh });

  return (
    <div className="mt-6 space-y-6">
      <label className="block text-sm">
        <span className="uppercase tracking-widest text-xs">Edition</span>
        <select
          value={eventId}
          onChange={(e) => setEventId(Number(e.target.value))}
          className="mt-1 block max-w-sm border border-masters-green/40 px-3 py-2 bg-white"
        >
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.year} — {e.name}
            </option>
          ))}
        </select>
      </label>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="font-serif text-xl">Recorded Standings</h2>
          {results.isLoading && <p className="text-sm">Loading…</p>}
          {results.data && results.data.length === 0 && (
            <p className="text-sm italic opacity-70 mt-2">None yet.</p>
          )}
          <ul className="mt-2 text-sm">
            {results.data?.map((r) => {
              const p = players.find((pp) => pp.id === r.playerId);
              return (
                <li
                  key={r.id}
                  className="flex justify-between border-b border-masters-green/15 py-1"
                >
                  <span>
                    {r.position}. {p ? `${p.firstName} ${p.lastName}` : `#${r.playerId}`} —{" "}
                    {r.totalScore} ({r.toPar > 0 ? `+${r.toPar}` : r.toPar})
                  </span>
                  <button
                    onClick={() => del.mutate(r.id)}
                    className="text-masters-red underline text-xs"
                  >
                    delete
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <form
          className="space-y-3 border border-masters-green/30 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!eventId || !form.playerId) return;
            create.mutate({ eventId, ...form });
          }}
        >
          <h2 className="font-serif text-xl">Add Standing</h2>
          <label className="block text-sm">
            <span className="uppercase tracking-widest text-xs">Player</span>
            <select
              value={form.playerId}
              onChange={(e) => setForm({ ...form, playerId: Number(e.target.value) })}
              className="mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white"
            >
              <option value={0}>— select —</option>
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.firstName} {p.lastName}
                </option>
              ))}
            </select>
          </label>
          <Input
            label="Position"
            type="number"
            value={String(form.position)}
            onChange={(v) => setForm({ ...form, position: Number(v) })}
          />
          <Input
            label="Total Score"
            type="number"
            value={String(form.totalScore)}
            onChange={(v) => setForm({ ...form, totalScore: Number(v) })}
          />
          <Input
            label="To Par"
            type="number"
            value={String(form.toPar)}
            onChange={(v) => setForm({ ...form, toPar: Number(v) })}
          />
          <Input
            label="Earnings (AUD)"
            type="number"
            value={String(form.earnings)}
            onChange={(v) => setForm({ ...form, earnings: Number(v) })}
          />
          {create.error && (
            <p className="text-masters-red text-sm">{(create.error as Error).message}</p>
          )}
          <button
            type="submit"
            disabled={create.isPending}
            className="bg-masters-green text-masters-cream px-4 py-2 uppercase tracking-widest text-xs disabled:opacity-50"
          >
            {create.isPending ? "..." : "Add"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="uppercase tracking-widest text-xs">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white"
      />
    </label>
  );
}
