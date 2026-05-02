import Link from "next/link";
import { Logo } from "./Logo";
import { getSession } from "@/lib/session";
import { SignOutButton } from "./SignOutButton";

export async function SiteHeader() {
  const session = await getSession();
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";

  const nav = [
    { href: "/", label: "Home" },
    { href: "/tournament", label: "The Tournament" },
    { href: "/tournament/leaderboard", label: "Leaderboard" },
    { href: "/players", label: "Players" },
    { href: "/courses", label: "Courses" },
    { href: "/champions", label: "Champions" },
    { href: "/past", label: "Past Cups" },
    { href: "/practice", label: "Practice Log" },
  ];

  return (
    <header className="bg-masters-green text-masters-cream border-b-4 border-masters-yellow">
      <div className="max-w-6xl mx-auto px-6 pt-6 pb-3 flex flex-col items-center gap-2">
        <Link href="/" className="flex flex-col items-center">
          <Logo size={84} />
          <h1 className="font-serif text-3xl tracking-[0.25em] mt-1">THE CARPE DIEM CUP</h1>
          <p className="text-xs tracking-[0.4em] text-masters-yellow mt-1">A TRADITION DOWN UNDER</p>
        </Link>
      </div>
      <nav className="bg-masters-green-dark">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-between text-sm">
          <ul className="flex flex-wrap gap-6 py-3">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className="uppercase tracking-widest hover:text-masters-yellow transition-colors"
                >
                  {n.label}
                </Link>
              </li>
            ))}
            {isAdmin && (
              <li>
                <Link
                  href="/admin"
                  className="uppercase tracking-widest text-masters-yellow hover:opacity-80"
                >
                  Admin
                </Link>
              </li>
            )}
          </ul>
          <div className="py-3 flex items-center gap-3">
            {session ? (
              <>
                <span className="text-xs opacity-80">Hello, {session.user.name}</span>
                <SignOutButton />
              </>
            ) : (
              <>
                <Link href="/sign-in" className="hover:text-masters-yellow uppercase tracking-widest">
                  Sign in
                </Link>
                <Link href="/sign-up" className="hover:text-masters-yellow uppercase tracking-widest">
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
