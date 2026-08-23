import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-[var(--brand)] text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-bold uppercase tracking-tight">
            Bússola Eleitoral
          </span>
          <span className="hidden text-xs uppercase tracking-widest text-white/70 sm:inline">
            Eleições 2026
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-bold uppercase">
          <Link href="/" className="hover:underline">
            Mapa
          </Link>
          <Link href="/presidencia" className="hover:underline">
            Presidência
          </Link>
        </nav>
      </div>
    </header>
  );
}
