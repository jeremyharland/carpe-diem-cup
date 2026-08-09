import type { ReactNode } from "react";

export function PageHeading({
  eyebrow,
  title,
  lede,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
}) {
  return (
    <header>
      {eyebrow && (
        <p className="uppercase tracking-[0.4em] text-xs text-masters-green/70">{eyebrow}</p>
      )}
      <h1 className="font-serif text-4xl border-b-2 border-masters-green pb-3 mt-1">{title}</h1>
      {lede && <p className="mt-4 italic">{lede}</p>}
    </header>
  );
}

export function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-serif text-2xl border-b border-masters-green/40 pb-2">{children}</h2>
  );
}

export function StatTile({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="border border-masters-green/30 p-3 text-center">
      <p className="font-serif text-2xl text-masters-green">{value}</p>
      <p className="text-xs uppercase tracking-widest opacity-70 mt-1">{label}</p>
    </div>
  );
}

export function DarkStatTile({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="bg-masters-green text-masters-cream p-6 text-center">
      <p className="font-serif text-4xl text-masters-yellow">{value}</p>
      <p className="text-xs uppercase tracking-widest mt-1">{label}</p>
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="uppercase tracking-widest text-xs">{label}</span>
      {children}
      {hint && <span className="block text-xs opacity-60 mt-1">{hint}</span>}
    </label>
  );
}

const controlClass =
  "mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white text-masters-green";

export function TextInput({
  label,
  value,
  onChange,
  type = "text",
  hint,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  hint?: ReactNode;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type">) {
  return (
    <Field label={label} hint={hint}>
      <input
        {...rest}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={controlClass}
      />
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 4,
  hint,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  hint?: ReactNode;
  placeholder?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <textarea
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={controlClass}
      />
    </Field>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  children,
  hint,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  children: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <Field label={label} hint={hint}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={controlClass}
      >
        {children}
      </select>
    </Field>
  );
}

export function PrimaryButton({
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className="bg-masters-green text-masters-cream px-5 py-3 uppercase tracking-widest text-xs hover:bg-masters-green-dark disabled:opacity-50"
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className="border border-masters-green/40 px-5 py-3 uppercase tracking-widest text-xs hover:bg-masters-green/10 disabled:opacity-50"
    >
      {children}
    </button>
  );
}

export function toPar(value: number) {
  return value === 0 ? "E" : value > 0 ? `+${value}` : String(value);
}

export function money(value: number | null | undefined) {
  return value ? `$${value.toLocaleString("en-AU")}` : "—";
}

export function auDate(
  value: Date | string,
  opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" },
) {
  return new Date(value).toLocaleDateString("en-AU", opts);
}
