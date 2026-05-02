"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useRouter } from "next/navigation";

type EventRow = {
  id: number;
  name: string;
  year: number;
  scheduleDate: string;
  isCurrent: boolean;
  venueId: number;
  venueName: string | null;
};
type Venue = { id: number; name: string; location: string | null };

async function postEvent(input: {
  name: string;
  year: number;
  venueId: number;
  scheduleDate: string;
  isCurrent: boolean;
}) {
  const r = await fetch("/api/admin/events", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message ?? "Save failed");
  return r.json();
}

async function patchEvent(id: number, body: object) {
  const r = await fetch(`/api/admin/events/${id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error("Update failed");
  return r.json();
}

export function EventsAdmin({ initial, venues }: { initial: EventRow[]; venues: Venue[] }) {
  const router = useRouter();
  const qc = useQueryClient();
  const refresh = () => {
    qc.invalidateQueries();
    router.refresh();
  };

  const [form, setForm] = useState({
    name: `Carpe Diem Cup ${new Date().getFullYear()}`,
    year: new Date().getFullYear(),
    venueId: venues[0]?.id ?? 0,
    scheduleDate: new Date().toISOString().slice(0, 10),
    isCurrent: false,
  });

  const create = useMutation({ mutationFn: postEvent, onSuccess: refresh });
  const setCurrent = useMutation({
    mutationFn: (id: number) => patchEvent(id, { isCurrent: true }),
    onSuccess: refresh,
  });

  return (
    <div className="grid md:grid-cols-2 gap-8 mt-6">
      <div>
        <h2 className="font-serif text-xl">Editions</h2>
        <ul className="mt-3 text-sm space-y-1">
          {initial.map((e) => (
            <li
              key={e.id}
              className="flex justify-between items-center border-b border-masters-green/15 py-1"
            >
              <span>
                <strong>{e.year}</strong> — {e.name} <span className="opacity-60">({e.venueName})</span>
                {e.isCurrent && (
                  <span className="ml-2 text-xs uppercase tracking-widest text-masters-red">
                    current
                  </span>
                )}
              </span>
              {!e.isCurrent && (
                <button
                  onClick={() => setCurrent.mutate(e.id)}
                  className="text-masters-red underline text-xs"
                >
                  set current
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      <form
        className="space-y-3 border border-masters-green/30 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          create.mutate({
            ...form,
            scheduleDate: new Date(form.scheduleDate).toISOString(),
          });
        }}
      >
        <h2 className="font-serif text-xl">Add Edition</h2>
        <Input label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
        <Input
          label="Year"
          type="number"
          value={String(form.year)}
          onChange={(v) => setForm({ ...form, year: Number(v) })}
        />
        <label className="block text-sm">
          <span className="uppercase tracking-widest text-xs">Venue</span>
          <select
            value={form.venueId}
            onChange={(e) => setForm({ ...form, venueId: Number(e.target.value) })}
            className="mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white"
          >
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        <Input
          label="Schedule date"
          type="date"
          value={form.scheduleDate}
          onChange={(v) => setForm({ ...form, scheduleDate: v })}
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isCurrent}
            onChange={(e) => setForm({ ...form, isCurrent: e.target.checked })}
          />
          <span>Mark as current</span>
        </label>
        {create.error && (
          <p className="text-masters-red text-sm">{(create.error as Error).message}</p>
        )}
        <button
          type="submit"
          disabled={create.isPending}
          className="bg-masters-green text-masters-cream px-4 py-2 uppercase tracking-widest text-xs disabled:opacity-50"
        >
          {create.isPending ? "..." : "Create"}
        </button>
      </form>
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
