"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Player = {
  id: number;
  firstName: string;
  lastName: string;
  slug: string;
  country: string;
  handicap: number;
  bio: string | null;
  hometown: string | null;
  turnedPro: number | null;
};

async function fetchPlayers(): Promise<Player[]> {
  const r = await fetch("/api/admin/players");
  if (!r.ok) throw new Error("load failed");
  return (await r.json()).players;
}

async function savePlayer(input: Partial<Player> & { id?: number }) {
  const method = input.id ? "PATCH" : "POST";
  const url = input.id ? `/api/admin/players/${input.id}` : "/api/admin/players";
  const r = await fetch(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message ?? "Save failed");
  return r.json();
}

export function PlayersAdmin({ initial }: { initial: Player[] }) {
  const qc = useQueryClient();
  const router = useRouter();
  const list = useQuery({
    queryKey: ["admin", "players"],
    queryFn: fetchPlayers,
    initialData: initial,
  });
  const [editing, setEditing] = useState<Partial<Player> | null>(null);

  const mut = useMutation({
    mutationFn: savePlayer,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "players"] });
      router.refresh();
      setEditing(null);
    },
  });

  return (
    <div className="grid md:grid-cols-2 gap-8 mt-6">
      <div>
        <button
          onClick={() =>
            setEditing({
              firstName: "",
              lastName: "",
              slug: "",
              country: "AUS",
              handicap: 0,
            })
          }
          className="bg-masters-green text-masters-cream px-4 py-2 uppercase tracking-widest text-xs"
        >
          + New Player
        </button>
        <ul className="mt-4 space-y-1 text-sm">
          {list.data?.map((p) => (
            <li
              key={p.id}
              className="flex justify-between border-b border-masters-green/15 py-1"
            >
              <span>
                {p.firstName} {p.lastName}{" "}
                <span className="opacity-60">({p.country}, hcp {p.handicap})</span>
              </span>
              <button
                className="text-masters-red underline text-xs"
                onClick={() => setEditing(p)}
              >
                edit
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        {editing && (
          <form
            className="space-y-3 border border-masters-green/30 p-5"
            onSubmit={(e) => {
              e.preventDefault();
              mut.mutate(editing);
            }}
          >
            <h3 className="font-serif text-xl">{editing.id ? "Edit" : "New"} Player</h3>
            <Input
              label="First name"
              value={editing.firstName ?? ""}
              onChange={(v) => setEditing({ ...editing, firstName: v })}
            />
            <Input
              label="Last name"
              value={editing.lastName ?? ""}
              onChange={(v) => setEditing({ ...editing, lastName: v })}
            />
            <Input
              label="Slug"
              value={editing.slug ?? ""}
              onChange={(v) => setEditing({ ...editing, slug: v })}
            />
            <Input
              label="Country"
              value={editing.country ?? "AUS"}
              onChange={(v) => setEditing({ ...editing, country: v })}
            />
            <Input
              label="Handicap"
              type="number"
              value={String(editing.handicap ?? 0)}
              onChange={(v) => setEditing({ ...editing, handicap: Number(v) })}
            />
            <Input
              label="Hometown"
              value={editing.hometown ?? ""}
              onChange={(v) => setEditing({ ...editing, hometown: v })}
            />
            <Input
              label="Turned pro"
              type="number"
              value={editing.turnedPro ? String(editing.turnedPro) : ""}
              onChange={(v) => setEditing({ ...editing, turnedPro: v ? Number(v) : null })}
            />
            <label className="block text-sm">
              <span className="uppercase tracking-widest text-xs">Bio</span>
              <textarea
                rows={4}
                value={editing.bio ?? ""}
                onChange={(e) => setEditing({ ...editing, bio: e.target.value })}
                className="mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white"
              />
            </label>
            {mut.error && (
              <p className="text-masters-red text-sm">{(mut.error as Error).message}</p>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={mut.isPending}
                className="bg-masters-green text-masters-cream px-4 py-2 uppercase tracking-widest text-xs disabled:opacity-50"
              >
                {mut.isPending ? "..." : "Save"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 uppercase tracking-widest text-xs border border-masters-green/40"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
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
