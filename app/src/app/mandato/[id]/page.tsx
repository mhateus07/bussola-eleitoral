import Link from "next/link";
import { notFound } from "next/navigation";
import brmap from "@/data/brmap.json";
import { CARGOS, TIPOS_EVENTO, type TipoEvento } from "@/data/tipos";
import {
  EVENTOS_POR_PAGINA,
  buscarMandatoPorSlug,
  listarEventos,
  resumoDoMandato,
} from "@/lib/mandatos";
import { dataBr } from "@/lib/datas";
import { resultadoLegivel } from "@/lib/resultado";
import LinhaDoTempo from "@/components/LinhaDoTempo";

type BrMapData = { paths: Record<string, { n: string }> };
const { paths } = brmap as BrMapData;

const moeda = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Contexto por tipo — o que o dado é e o que ele NÃO diz. */
const NOTAS: Record<TipoEvento, string> = {
  voto: "Só votações nominais registram voto individual. Votações simbólicas não aparecem aqui — a ausência de um voto não indica ausência do parlamentar.",
  proposicao:
    "Inclui projetos, requerimentos, indicações e outros tipos de proposição em que o parlamentar assina como autor ou coautor.",
  despesa:
    "Valor líquido reembolsado pela cota parlamentar, como publicado pela Câmara. Valores negativos são restituições.",
};

export default async function MandatoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const m = buscarMandatoPorSlug(id);
  if (!m) notFound();

  const tipo =
    typeof sp.tipo === "string" && sp.tipo in TIPOS_EVENTO ? (sp.tipo as TipoEvento) : undefined;
  const pagina = Math.max(1, Number(sp.pagina) || 1);

  const { porTipo, ultimaColeta } = resumoDoMandato(m);
  const totalGeral = porTipo.reduce((s, t) => s + t.total, 0);
  const totalFiltro = tipo ? (porTipo.find((t) => t.tipo === tipo)?.total ?? 0) : totalGeral;
  const totalPaginas = Math.max(1, Math.ceil(totalFiltro / EVENTOS_POR_PAGINA));
  const eventos = listarEventos(m, { tipo, pagina });

  const antesDaPosse = new Date().toISOString().slice(0, 10) < m.inicio;
  const estado = paths[m.uf];
  const hrefFiltro = (t?: TipoEvento, p = 1) => {
    const q = new URLSearchParams();
    if (t) q.set("tipo", t);
    if (p > 1) q.set("pagina", String(p));
    const s = q.toString();
    return `/mandato/${m.id}${s ? `?${s}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="mb-6 text-sm font-bold uppercase text-[var(--muted)]">
        <Link href="/" className="hover:underline">
          Mapa
        </Link>{" "}
        /{" "}
        <Link href={`/${m.uf.toLowerCase()}`} className="hover:underline">
          {estado?.n ?? m.uf}
        </Link>{" "}
        /{" "}
        <Link href={`/${m.uf.toLowerCase()}/eleitos`} className="hover:underline">
          Eleitos
        </Link>{" "}
        / {m.nomeUrna}
      </p>

      <header className="mb-8">
        <h1 className="text-2xl break-words">{m.nomeUrna}</h1>
        <p className="text-[var(--muted)]">
          {CARGOS[m.cargo].nome} — {m.uf} · {m.partido}
        </p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Mandato de {dataBr(m.inicio)} a {dataBr(m.fim)} · resultado no TSE:{" "}
          {resultadoLegivel(m.resultado).toLowerCase()}
        </p>
        <p className="mt-3 text-sm">
          <Link
            href={`/${m.uf.toLowerCase()}/${m.cargo}/${m.id}`}
            className="font-bold text-[var(--brand)] underline"
          >
            Ver ficha da candidatura (bens, campanha, histórico)
          </Link>
        </p>
      </header>

      <section className="mb-8">
        <h2 className="mb-2 text-base">Linha do tempo</h2>
        {totalGeral === 0 ? (
          <div className="rounded-[var(--radius)] border border-dashed border-[var(--line)] px-5 py-8 text-center text-[var(--muted)]">
            <p>Ainda não há atos oficiais coletados para este mandato.</p>
            <p className="mt-2 text-sm">
              {m.cargo === "deputado-estadual"
                ? "A coleta da Assembleia Legislativa de MG ainda não está disponível nesta versão."
                : m.cargo === "governador"
                  ? "A coleta de atos do Governo de MG ainda não está disponível nesta versão."
                  : `O mandato começa em ${dataBr(m.inicio)}. Os atos passam a aparecer aqui depois da posse.`}
            </p>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-[var(--muted)]">
              Atos oficiais registrados nas fontes públicas, do mais recente para o mais antigo.
              {antesDaPosse
                ? ` O novo mandato começa em ${dataBr(m.inicio)}; até lá, aparece a atividade no mandato atual.`
                : ""}
              {ultimaColeta ? ` Coletado em ${dataBr(ultimaColeta)}.` : ""}
            </p>

            <dl className="mb-6 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {porTipo.map((t) => (
                <div
                  key={t.tipo}
                  className="rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-4 py-3"
                >
                  <dt className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                    {TIPOS_EVENTO[t.tipo].plural}
                  </dt>
                  <dd className="mono text-xl font-bold">{t.total.toLocaleString("pt-BR")}</dd>
                  <dd className="text-xs text-[var(--faint)]">
                    {t.tipo === "despesa" && t.valorTotal !== undefined
                      ? `${moeda(t.valorTotal)} · `
                      : ""}
                    {dataBr(t.primeiraData)} a {dataBr(t.ultimaData)}
                  </dd>
                </div>
              ))}
            </dl>

            <nav aria-label="Filtrar por tipo de ato" className="mb-4 flex flex-wrap gap-2">
              {([undefined, ...porTipo.map((t) => t.tipo)] as (TipoEvento | undefined)[]).map(
                (t) => {
                  const ativo = t === tipo;
                  return (
                    <Link
                      key={t ?? "todos"}
                      href={hrefFiltro(t)}
                      aria-current={ativo ? "page" : undefined}
                      className={`rounded-full border px-3 py-1.5 text-sm font-bold ${
                        ativo
                          ? // `!` porque o `a { color }` global (fora de layer) vence utilitário
                            "border-[var(--brand)] bg-[var(--brand)] text-[var(--bg)]!"
                          : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--brand)]"
                      }`}
                    >
                      {t ? TIPOS_EVENTO[t].plural : "Todos"}
                    </Link>
                  );
                },
              )}
            </nav>

            {tipo && <p className="mb-4 text-xs text-[var(--faint)]">{NOTAS[tipo]}</p>}

            {eventos.length === 0 ? (
              <p className="py-6 text-center text-[var(--muted)]">Nenhum ato nesta página.</p>
            ) : (
              <LinhaDoTempo eventos={eventos} />
            )}

            {totalPaginas > 1 && (
              <nav
                aria-label="Paginação"
                className="mt-6 flex items-center justify-between gap-3 text-sm"
              >
                {pagina > 1 ? (
                  <Link href={hrefFiltro(tipo, pagina - 1)} className="font-bold underline">
                    ← Mais recentes
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-[var(--muted)]">
                  Página {pagina} de {totalPaginas}
                </span>
                {pagina < totalPaginas ? (
                  <Link href={hrefFiltro(tipo, pagina + 1)} className="font-bold underline">
                    Mais antigos →
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
