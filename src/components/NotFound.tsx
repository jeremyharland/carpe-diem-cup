import { Link } from "@tanstack/react-router";

export function NotFound() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-24 text-center">
      <p className="uppercase tracking-[0.4em] text-xs text-masters-green/70">Out of Bounds</p>
      <h1 className="font-serif text-5xl mt-3">Lost Ball</h1>
      <p className="mt-4 italic">
        That hole isn&rsquo;t on our card. Take a drop and play on.
      </p>
      <Link
        to="/"
        className="mt-8 inline-block bg-masters-green text-masters-cream px-6 py-3 uppercase tracking-widest text-sm hover:bg-masters-green-dark"
      >
        Back to the clubhouse
      </Link>
    </div>
  );
}
