import { useState } from "react";
import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { z } from "zod";
import { signIn } from "@/lib/auth-client";
import { fetchAuthProviders } from "@/server/fn/public";
import { GoogleButton } from "@/components/GoogleButton";
import { PageHeading, PrimaryButton, TextInput } from "@/components/ui";

const search = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/sign-in")({
  validateSearch: search,
  beforeLoad: ({ context, search }) => {
    if (context.viewer) throw redirect({ href: search.redirect ?? "/" });
  },
  loader: () => fetchAuthProviders(),
  component: SignInPage,
});

function SignInPage() {
  const router = useRouter();
  const providers = Route.useLoaderData();
  const { redirect: redirectTo } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <PageHeading title="Sign In" />
      <form
        className="mt-6 space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setError(null);
          setPending(true);
          const result = await signIn.email({ email, password });
          setPending(false);
          if (result.error) {
            setError(result.error.message ?? "Sign-in failed");
            return;
          }
          await router.invalidate();
          router.navigate({ href: redirectTo ?? "/" });
        }}
      >
        <TextInput label="Email" type="email" value={email} onChange={setEmail} required />
        <TextInput
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          required
        />
        {error && <p className="text-masters-red text-sm">{error}</p>}
        <PrimaryButton type="submit" disabled={pending}>
          {pending ? "…" : "Sign In"}
        </PrimaryButton>
      </form>

      {providers.google && (
        <>
          <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-widest opacity-60">
            <span className="h-px flex-1 bg-masters-green/30" />
            or
            <span className="h-px flex-1 bg-masters-green/30" />
          </div>
          <GoogleButton callbackURL={redirectTo ?? "/"} />
        </>
      )}

      <p className="mt-6 text-sm">
        No account?{" "}
        <Link to="/sign-up" className="text-masters-red underline">
          Create one
        </Link>
        .
      </p>
    </div>
  );
}
