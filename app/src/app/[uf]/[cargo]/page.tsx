import Link from "next/link";
import { notFound } from "next/navigation";
import brmap from "@/data/brmap.json";
import { CARGOS, CARGOS_ESTADUAIS, type CargoSlug } from "@/data/tipos";
import { candidatosPorEstadoECargo } from "@/data/mock-candidatos";

type BrMapData = { paths: Record<string, { n: string }> };
const { paths } = brmap as BrMapData;

export default async function CargoPage({
  params,
}: {
  params: Promise<{ uf: string; cargo: string }>;
}) {
  const { uf, cargo } = await params;
  const ufCode = uf.toUpperCase();
  const estado = paths[ufCode];
  if (!estado || !CARGOS_ESTADUAIS.includes(cargo as CargoSlug)) notFound();

  const cargoSlug = cargo as CargoSlug;
  const candidatos = candidatosPorEstadoECargo(ufCode, cargoSlug);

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
        / {CARGOS[cargoSlug].nome}
      </p>
      <h1 className="mb-6">
        {CARGOS[cargoSlug].nome} — {estado.n}
      </h1>

      {candidatos.length === 0 ? (
        <div className="rounded-[var(--radius)] border border-dashed border-[var(--line)] px-5 py-8 text-center text-[var(--muted)]">
          <p>
            Neste protótipo, os candidatos de exemplo estão só em{" "}
            <strong className="text-[var(--ink)]">Minas Gerais</strong> (
            {CARGOS.governador.nome}) e na{" "}
            <Link href="/presidencia" className="text-[var(--brand-ink)] underline">
              Presidência
            </Link>
            .
            <br />
            No produto real, todos os estados e cargos são preenchidos com
            dados do TSE.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {candidatos.map((c) => (
            <li key={c.id}>
              <Link
                href={`/${uf}/${cargo}/${c.id}`}
                className="flex items-center justify-between gap-4 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-4 py-4 transition-colors hover:border-[var(--brand)]"
              >
                <div className="flex items-center gap-3">
                  <span className="mono flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[var(--brand-soft)] font-bold text-[var(--brand-ink)]">
                    {c.numero}
                  </span>
                  <div>
                    <p className="font-bold">{c.nomeUrna}</p>
                    <p className="text-sm text-[var(--muted)]">
                      {c.partido}
                      {c.coligacao ? ` · ${c.coligacao}` : ""}
                    </p>
                  </div>
                </div>
                <span className="text-sm text-[var(--muted)]">Ver ficha →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
