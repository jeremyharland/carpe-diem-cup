import { Link } from "@tanstack/react-router";

export function ErrorPanel({ error }: { error: unknown }) {
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "Unknown error";
  const forbidden = message === "FORBIDDEN" || message === "UNAUTHORIZED";

  return (
    <div className="max-w-3xl mx-auto px-6 py-20">
      <p className="uppercase tracking-[0.4em] text-xs text-masters-green/70">Rules Official</p>
      <h1 className="font-serif text-4xl mt-2">
        {forbidden ? "Members Only" : "Two-Stroke Penalty"}
      </h1>
      <p className="mt-4">
        {forbidden
          ? "You don't have the credentials for this part of the club."
          : "Something went wrong while loading this page."}
      </p>
      <pre className="mt-4 text-xs bg-masters-green text-masters-cream p-4 overflow-x-auto">
        {message}
      </pre>
      <Link to="/" className="mt-6 inline-block text-masters-red underline">
        Return to the clubhouse
      </Link>
    </div>
  );
}
