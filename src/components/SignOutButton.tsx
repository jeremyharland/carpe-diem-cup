"use client";
import { signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await signOut();
        router.refresh();
      }}
      className="text-xs uppercase tracking-widest hover:text-masters-yellow"
    >
      Sign out
    </button>
  );
}
