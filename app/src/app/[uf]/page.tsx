import Link from "next/link";
import { notFound } from "next/navigation";
import brmap from "@/data/brmap.json";
import { CARGOS, CARGOS_ESTADUAIS } from "@/data/tipos";
import { listarMandatosPorUf } from "@/lib/mandatos";

type BrMapData = { paths: Record<string, { n: string }> };
const { paths } = brmap as BrMapData;

export function generateStaticParams() {
  return Object.keys(paths).map((uf) => ({ uf: uf.toLowerCase() }));
}

export default async function EstadoPage({
  params,
}: {
  params: Promise<{ uf: string }>;
}) {
  const { uf } = await params;
  const ufCode = uf.toUpperCase();
  const estado = paths[ufCode];
  if (!estado) notFound();
  const temEleitos = listarMandatosPorUf(ufCode).length > 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="mb-1 text-sm font-bold uppercase text-[var(--muted)]">
        <Link href="/" className="hover:underline">
          Mapa
        </Link>{" "}
        / {estado.n}
      </p>
      <h1 className="mb-6">{estado.n}</h1>

      {temEleitos && (
        <Link
          href={`/${uf}/eleitos`}
          className="mb-6 flex items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--brand)] bg-[var(--brand-soft)] px-4 py-4 transition-colors hover:border-[var(--brand-strong)]"
        >
          <span>
            <span className="block font-bold text-[var(--brand-ink)]">Eleitos em 2026</span>
            <span className="block text-sm text-[var(--muted)]">
              Acompanhe o mandato: votos, proposições e gastos, com fonte oficial
            </span>
          </span>
          <span className="flex-none text-sm font-bold text-[var(--brand-ink)]">Ver →</span>
        </Link>
      )}

      <h2 className="mb-2 text-base">Candidaturas 2026</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        {CARGOS_ESTADUAIS.map((cargo) => (
          <Link
            key={cargo}
            href={`/${uf}/${cargo}`}
            className="flex items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-4 py-4 transition-colors hover:border-[var(--brand)]"
          >
            <span className="font-bold">{CARGOS[cargo].nome}</span>
            <span className="text-sm text-[var(--muted)]">Ver candidatos →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
