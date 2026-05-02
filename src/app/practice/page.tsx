import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { PracticeForm } from "./PracticeForm";

export default async function PracticePage() {
  const session = await getSession();
  if (!session) {
    return (
      <div className="max-w-md mx-auto px-6 py-16">
        <h1 className="font-serif text-3xl border-b-2 border-masters-green pb-2">Practice Log</h1>
        <p className="mt-6">
          Please{" "}
          <Link href="/sign-in" className="text-masters-red underline">
            sign in
          </Link>{" "}
          to log your practice rounds.
        </p>
      </div>
    );
  }
  // ensure session valid (no-op redirect for type)
  void redirect;
  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="font-serif text-3xl border-b-2 border-masters-green pb-2">
        Practice Log
      </h1>
      <p className="mt-3 text-sm">
        Track your rounds outside the Cup. Logged rounds appear on your player profile.
      </p>
      <div className="mt-8">
        <PracticeForm />
      </div>
    </div>
  );
}
