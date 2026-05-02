"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signUp } from "@/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <h1 className="font-serif text-3xl border-b-2 border-masters-green pb-2">Create Account</h1>
      <form
        className="mt-6 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setErr(null);
          setPending(true);
          const res = await signUp.email({ email, password, name });
          setPending(false);
          if (res.error) setErr(res.error.message ?? "Sign-up failed");
          else {
            router.push("/");
            router.refresh();
          }
        }}
      >
        <Field label="Name" type="text" value={name} onChange={setName} />
        <Field label="Email" type="email" value={email} onChange={setEmail} />
        <Field label="Password" type="password" value={password} onChange={setPassword} />
        {err && <p className="text-masters-red text-sm">{err}</p>}
        <button
          type="submit"
          disabled={pending}
          className="w-full bg-masters-green text-masters-cream py-3 uppercase tracking-widest text-sm hover:bg-masters-green-dark disabled:opacity-50"
        >
          {pending ? "..." : "Sign Up"}
        </button>
      </form>
      <p className="mt-6 text-sm">
        Already have one?{" "}
        <Link href="/sign-in" className="text-masters-red underline">
          Sign in
        </Link>
        .
      </p>
    </div>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="uppercase tracking-widest text-xs">{label}</span>
      <input
        type={type}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block w-full border border-masters-green/40 px-3 py-2 bg-white"
      />
    </label>
  );
}
