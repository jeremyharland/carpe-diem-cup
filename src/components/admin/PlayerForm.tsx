import { useState } from "react";
import {
  GhostButton,
  PrimaryButton,
  SelectField,
  TextArea,
  TextInput,
} from "@/components/ui";

export type PlayerFormValues = {
  firstName: string;
  lastName: string;
  slug: string;
  country: string;
  handicap: number;
  hometown: string | null;
  turnedPro: number | null;
  photoUrl: string | null;
  bio: string | null;
  userId: string | null;
};

export type UserOption = { id: string; name: string; email: string };

export const emptyPlayer: PlayerFormValues = {
  firstName: "",
  lastName: "",
  slug: "",
  country: "AUS",
  handicap: 0,
  hometown: null,
  turnedPro: null,
  photoUrl: null,
  bio: null,
  userId: null,
};

export function slugify(first: string, last: string) {
  return `${first} ${last}`
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function PlayerForm({
  initial,
  users,
  onSubmit,
  submitLabel,
  onCancel,
  onDelete,
}: {
  initial: PlayerFormValues;
  users: UserOption[];
  onSubmit: (values: PlayerFormValues) => Promise<void>;
  submitLabel: string;
  onCancel?: () => void;
  onDelete?: () => Promise<void>;
}) {
  const [values, setValues] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.slug));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  function patch(next: Partial<PlayerFormValues>) {
    setValues((prev) => {
      const merged = { ...prev, ...next };
      if (!slugTouched && (next.firstName !== undefined || next.lastName !== undefined)) {
        merged.slug = slugify(merged.firstName, merged.lastName);
      }
      return merged;
    });
  }

  async function run(action: () => Promise<void>) {
    setError(null);
    setPending(true);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        void run(() => onSubmit(values));
      }}
    >
      <fieldset className="space-y-4 border border-masters-green/30 p-5">
        <legend className="px-2 font-serif text-lg">Identity</legend>
        <div className="grid sm:grid-cols-2 gap-4">
          <TextInput
            label="First name"
            value={values.firstName}
            onChange={(value) => patch({ firstName: value })}
            required
          />
          <TextInput
            label="Last name"
            value={values.lastName}
            onChange={(value) => patch({ lastName: value })}
            required
          />
        </div>
        <TextInput
          label="Profile slug"
          value={values.slug}
          onChange={(value) => {
            setSlugTouched(true);
            patch({ slug: value });
          }}
          required
          hint={`Public URL: /players/${values.slug || "…"}`}
        />
        <div className="grid sm:grid-cols-3 gap-4">
          <TextInput
            label="Country code"
            value={values.country}
            onChange={(value) => patch({ country: value.toUpperCase().slice(0, 3) })}
            required
            hint="Three letters, e.g. AUS"
          />
          <TextInput
            label="Handicap"
            type="number"
            step="0.1"
            value={String(values.handicap)}
            onChange={(value) => patch({ handicap: value === "" ? 0 : Number(value) })}
          />
          <TextInput
            label="Turned pro"
            type="number"
            value={values.turnedPro === null ? "" : String(values.turnedPro)}
            onChange={(value) => patch({ turnedPro: value ? Number(value) : null })}
          />
        </div>
        <TextInput
          label="Hometown"
          value={values.hometown ?? ""}
          onChange={(value) => patch({ hometown: value || null })}
        />
      </fieldset>

      <fieldset className="space-y-4 border border-masters-green/30 p-5">
        <legend className="px-2 font-serif text-lg">Profile</legend>
        <TextInput
          label="Photo URL"
          value={values.photoUrl ?? ""}
          onChange={(value) => patch({ photoUrl: value || null })}
          hint="Full https:// link to a headshot."
        />
        {values.photoUrl && (
          <img
            src={values.photoUrl}
            alt="Player headshot preview"
            className="w-32 h-32 object-cover border-2 border-masters-green"
          />
        )}
        <TextArea
          label="Bio"
          rows={6}
          value={values.bio ?? ""}
          onChange={(value) => patch({ bio: value || null })}
          placeholder="Won the 2023 Cup after holing out from the car park on 18."
        />
      </fieldset>

      <fieldset className="space-y-4 border border-masters-green/30 p-5">
        <legend className="px-2 font-serif text-lg">Account link</legend>
        <SelectField
          label="Linked user account"
          value={values.userId ?? ""}
          onChange={(value) => patch({ userId: value || null })}
          hint="The linked user can log practice rounds against this profile. One account per player."
        >
          <option value="">— not linked —</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.email} ({user.name})
            </option>
          ))}
        </SelectField>
      </fieldset>

      {error && <p className="text-masters-red text-sm">{error}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <PrimaryButton type="submit" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </PrimaryButton>
        {onCancel && (
          <GhostButton type="button" onClick={onCancel} disabled={pending}>
            Cancel
          </GhostButton>
        )}
        {onDelete && (
          <div className="ml-auto flex items-center gap-3">
            {confirmDelete ? (
              <>
                <span className="text-sm text-masters-red">Delete this profile?</span>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => void run(onDelete)}
                  className="bg-masters-red text-white px-4 py-2 uppercase tracking-widest text-xs disabled:opacity-50"
                >
                  Yes, delete
                </button>
                <GhostButton type="button" onClick={() => setConfirmDelete(false)}>
                  Keep
                </GhostButton>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="text-masters-red underline text-xs uppercase tracking-widest"
              >
                Delete player
              </button>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
