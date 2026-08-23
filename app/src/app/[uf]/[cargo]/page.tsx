import Link from "next/link";
import { notFound } from "next/navigation";
import brmap from "@/data/brmap.json";
import { CARGOS, CARGOS_ESTADUAIS, type CargoSlug } from "@/data/tipos";
import { listarResumoCandidatos } from "@/lib/candidatos";
import ListaCandidatos from "@/components/ListaCandidatos";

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
  const candidatos = listarResumoCandidatos({ uf: ufCode, cargo: cargoSlug });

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
          <p>Nenhum candidato encontrado para {estado.n}.</p>
        </div>
      ) : (
        <ListaCandidatos candidatos={candidatos} hrefBase={`/${uf}/${cargo}`} />
      )}
    </div>
  );
}
