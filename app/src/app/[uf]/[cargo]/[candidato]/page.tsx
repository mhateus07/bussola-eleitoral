import Link from "next/link";
import { notFound } from "next/navigation";
import brmap from "@/data/brmap.json";
import { CARGOS, type CargoSlug } from "@/data/tipos";
import { buscarCandidatoPorSlug } from "@/lib/candidatos";
import FichaCandidato from "@/components/FichaCandidato";

type BrMapData = { paths: Record<string, { n: string }> };
const { paths } = brmap as BrMapData;

export default async function CandidatoPage({
  params,
}: {
  params: Promise<{ uf: string; cargo: string; candidato: string }>;
}) {
  const { uf, cargo, candidato } = await params;
  const ufCode = uf.toUpperCase();
  const estado = paths[ufCode];
  const c = buscarCandidatoPorSlug(candidato);
  if (!estado || !c || c.uf !== ufCode || c.cargo !== (cargo as CargoSlug)) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="mb-6 text-sm font-bold uppercase text-[var(--muted)]">
        <Link href="/" className="hover:underline">
          Mapa
        </Link>{" "}
        /{" "}
        <Link href={`/${uf}`} className="hover:underline">
          {estado.n}
        </Link>{" "}
        /{" "}
        <Link href={`/${uf}/${cargo}`} className="hover:underline">
          {CARGOS[cargo as CargoSlug].nome}
        </Link>{" "}
        / {c.nomeUrna}
      </p>
      <FichaCandidato candidato={c} />
    </div>
  );
}
