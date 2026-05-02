export function SiteFooter() {
  return (
    <footer className="bg-masters-green text-masters-cream/80 mt-16 border-t-4 border-masters-yellow">
      <div className="max-w-6xl mx-auto px-6 py-8 text-center text-xs tracking-widest uppercase">
        <p>The Carpe Diem Cup &copy; {new Date().getFullYear()} — A Parody. Seize the Day.</p>
        <p className="mt-2 opacity-60">Not affiliated with Augusta National Golf Club.</p>
      </div>
    </footer>
  );
}
