import Link from "next/link";
import { listarCandidatosPresidente } from "@/lib/candidatos";

export default function PresidenciaPage() {
  const candidatos = listarCandidatosPresidente();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="mb-1 text-sm font-bold uppercase text-[var(--muted)]">
        <Link href="/" className="hover:underline">
          Mapa
        </Link>{" "}
        / Presidência
      </p>
      <h1 className="mb-6">Presidência da República</h1>

      <ul className="flex flex-col gap-3">
        {candidatos.map((c) => (
          <li key={c.id}>
            <Link
              href={`/presidencia/${c.id}`}
              className="flex items-center justify-between gap-4 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-4 py-4 transition-colors hover:border-[var(--brand)]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="mono flex h-10 min-w-10 flex-none items-center justify-center rounded-full bg-[var(--brand-soft)] px-1.5 text-sm font-bold text-[var(--brand-ink)]">
                  {c.numero}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-bold">{c.nomeUrna}</p>
                  <p className="truncate text-sm text-[var(--muted)]">
                    {c.partido}
                    {c.coligacao ? ` · ${c.coligacao}` : ""}
                  </p>
                </div>
              </div>
              <span className="flex-none text-sm text-[var(--muted)]">
                Ver ficha →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
