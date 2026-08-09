import { Link, useRouter } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { signOut } from "@/lib/auth-client";

type Viewer = { id: string; name: string; email: string; role: string } | null;

const nav = [
  { to: "/", label: "Home" },
  { to: "/tournament", label: "The Tournament" },
  { to: "/tournament/leaderboard", label: "Leaderboard" },
  { to: "/players", label: "Players" },
  { to: "/courses", label: "Courses" },
  { to: "/champions", label: "Champions" },
  { to: "/past", label: "Past Cups" },
  { to: "/practice", label: "Practice Log" },
] as const;

export function SiteHeader({ viewer }: { viewer: Viewer }) {
  const router = useRouter();
  const isAdmin = viewer?.role === "admin";

  return (
    <header className="bg-masters-green text-masters-cream border-b-4 border-masters-yellow">
      <div className="max-w-6xl mx-auto px-6 pt-6 pb-3 flex flex-col items-center gap-2">
        <Link to="/" className="flex flex-col items-center">
          <Logo size={84} />
          <h1 className="font-serif text-3xl tracking-[0.25em] mt-1">THE CARPE DIEM CUP</h1>
          <p className="text-xs tracking-[0.4em] text-masters-yellow mt-1">
            A TRADITION DOWN UNDER
          </p>
        </Link>
      </div>
      <nav className="bg-masters-green-dark">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-between text-sm">
          <ul className="flex flex-wrap gap-6 py-3">
            {nav.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  activeOptions={{ exact: item.to === "/" }}
                  activeProps={{ className: "text-masters-yellow" }}
                  className="uppercase tracking-widest hover:text-masters-yellow transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            {isAdmin && (
              <li>
                <Link
                  to="/admin"
                  className="uppercase tracking-widest text-masters-yellow hover:opacity-80"
                >
                  Admin
                </Link>
              </li>
            )}
          </ul>
          <div className="py-3 flex items-center gap-3">
            {viewer ? (
              <>
                <span className="text-xs opacity-80">Hello, {viewer.name}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                    await router.invalidate();
                    router.navigate({ to: "/" });
                  }}
                  className="text-xs uppercase tracking-widest hover:text-masters-yellow"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/sign-in"
                  className="hover:text-masters-yellow uppercase tracking-widest"
                >
                  Sign in
                </Link>
                <Link
                  to="/sign-up"
                  className="hover:text-masters-yellow uppercase tracking-widest"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
