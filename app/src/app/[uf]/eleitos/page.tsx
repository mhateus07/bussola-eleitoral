import Link from "next/link";
import { notFound } from "next/navigation";
import brmap from "@/data/brmap.json";
import { CARGOS, CARGOS_ESTADUAIS } from "@/data/tipos";
import { listarMandatosPorUf } from "@/lib/mandatos";

type BrMapData = { paths: Record<string, { n: string }> };
const { paths } = brmap as BrMapData;

export default async function EleitosPage({ params }: { params: Promise<{ uf: string }> }) {
  const { uf } = await params;
  const ufCode = uf.toUpperCase();
  const estado = paths[ufCode];
  if (!estado) notFound();

  const mandatos = listarMandatosPorUf(ufCode);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="mb-1 text-sm font-bold uppercase text-[var(--muted)]">
        <Link href="/" className="hover:underline">
          Mapa
        </Link>{" "}
        /{" "}
        <Link href={`/${uf}`} className="hover:underline">
          {estado.n}
        </Link>{" "}
        / Eleitos
      </p>
      <h1 className="mb-2">Eleitos em 2026 — {estado.n}</h1>
      <p className="mb-6 text-sm text-[var(--muted)]">
        Resultado oficial do TSE. Em ordem alfabética dentro de cada cargo. Fonte:{" "}
        <a
          href="https://dadosabertos.tse.jus.br/dataset/candidatos-2026"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Portal de Dados Abertos do TSE
        </a>
        .
      </p>

      {mandatos.length === 0 ? (
        <div className="rounded-[var(--radius)] border border-dashed border-[var(--line)] px-5 py-8 text-center text-[var(--muted)]">
          <p>Os eleitos de {estado.n} ainda não foram carregados.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {CARGOS_ESTADUAIS.map((cargo) => {
            const doCargo = mandatos.filter((m) => m.cargo === cargo);
            if (doCargo.length === 0) return null;
            return (
              <section key={cargo}>
                <h2 className="mb-2 text-base">
                  {CARGOS[cargo].nome}{" "}
                  <span className="mono font-normal text-[var(--muted)]">({doCargo.length})</span>
                </h2>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {doCargo.map((m) => (
                    <li key={m.id}>
                      <Link
                        href={`/mandato/${m.id}`}
                        className="flex items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-4 py-3 transition-colors hover:border-[var(--brand)]"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-bold">{m.nomeUrna}</span>
                          <span className="block text-sm text-[var(--muted)]">{m.partido}</span>
                        </span>
                        <span className="flex-none text-sm text-[var(--muted)]">Acompanhar →</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
