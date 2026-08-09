import { useState } from "react";
import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { signUp } from "@/lib/auth-client";
import { fetchAuthProviders } from "@/server/fn/public";
import { GoogleButton } from "@/components/GoogleButton";
import { PageHeading, PrimaryButton, TextInput } from "@/components/ui";

export const Route = createFileRoute("/sign-up")({
  beforeLoad: ({ context }) => {
    if (context.viewer) throw redirect({ to: "/" });
  },
  loader: () => fetchAuthProviders(),
  component: SignUpPage,
});

function SignUpPage() {
  const router = useRouter();
  const providers = Route.useLoaderData();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <PageHeading title="Create Account" />
      <form
        className="mt-6 space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setError(null);
          setPending(true);
          const result = await signUp.email({ email, password, name });
          setPending(false);
          if (result.error) {
            setError(result.error.message ?? "Sign-up failed");
            return;
          }
          await router.invalidate();
          router.navigate({ to: "/" });
        }}
      >
        <TextInput label="Name" value={name} onChange={setName} required />
        <TextInput label="Email" type="email" value={email} onChange={setEmail} required />
        <TextInput
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          required
          minLength={8}
          hint="At least 8 characters."
        />
        {error && <p className="text-masters-red text-sm">{error}</p>}
        <PrimaryButton type="submit" disabled={pending}>
          {pending ? "…" : "Sign Up"}
        </PrimaryButton>
      </form>

      {providers.google && (
        <>
          <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-widest opacity-60">
            <span className="h-px flex-1 bg-masters-green/30" />
            or
            <span className="h-px flex-1 bg-masters-green/30" />
          </div>
          <GoogleButton label="Sign up with Google" />
        </>
      )}

      <p className="mt-6 text-sm">
        Already have one?{" "}
        <Link to="/sign-in" className="text-masters-red underline">
          Sign in
        </Link>
        .
      </p>
    </div>
  );
}
