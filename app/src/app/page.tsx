import Link from "next/link";
import BrazilMap from "@/components/BrazilMap";

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <section className="mb-8 flex flex-col gap-3 border-b border-[var(--line)] pb-8">
        <span className="w-fit rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-bold uppercase tracking-widest text-[var(--brand-ink)]">
          Apartidário · fonte oficial
        </span>
        <h1>Conheça os candidatos com dado oficial, não propaganda</h1>
        <p className="max-w-2xl text-[var(--muted)]">
          Navegue pelo mapa, escolha seu estado e o cargo, e veja a ficha
          completa de cada candidato — sempre com a fonte ao lado de cada
          informação.
        </p>
      </section>

      <section className="mb-10">
        <Link
          href="/presidencia"
          className="flex items-center justify-between gap-4 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-5 py-4 transition-colors hover:border-[var(--brand)]"
        >
          <div>
            <h3 className="text-base">Presidência da República</h3>
            <p className="text-sm text-[var(--muted)]">
              Cargo nacional — fora do mapa
            </p>
          </div>
          <span className="text-sm font-bold uppercase text-[var(--brand-ink)]">
            Ver candidatos →
          </span>
        </Link>
      </section>

      <section>
        <div className="mb-1 flex items-baseline justify-between gap-3">
          <h2>Escolha o seu estado</h2>
          <span className="text-sm text-[var(--muted)]">
            Governador · Senador · Deputados
          </span>
        </div>
        <BrazilMap />
        <p className="mt-4 text-center text-sm text-[var(--muted)]">
          Clique em um estado para ver os cargos.{" "}
          <strong className="text-[var(--ink)]">Minas Gerais</strong> está
          com dados de exemplo neste protótipo.
        </p>
      </section>
    </div>
  );
}
