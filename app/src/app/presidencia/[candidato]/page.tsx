import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarCandidatoPorSlug } from "@/lib/candidatos";
import FichaCandidato from "@/components/FichaCandidato";

export default async function CandidatoPresidencaPage({
  params,
}: {
  params: Promise<{ candidato: string }>;
}) {
  const { candidato } = await params;
  const c = buscarCandidatoPorSlug(candidato);
  if (!c || c.cargo !== "presidente") notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="mb-6 text-sm font-bold uppercase text-[var(--muted)]">
        <Link href="/" className="hover:underline">
          Mapa
        </Link>{" "}
        /{" "}
        <Link href="/presidencia" className="hover:underline">
          Presidência
        </Link>{" "}
        / {c.nomeUrna}
      </p>
      <FichaCandidato candidato={c} />
    </div>
  );
}
