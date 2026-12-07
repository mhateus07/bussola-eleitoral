import { CASAS, TIPOS_EVENTO, type EventoMandato } from "@/data/tipos";
import { dataBr, horaBr, mesAnoBr } from "@/lib/datas";

const moeda = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/**
 * Lista cronológica de atos oficiais agrupada por mês. Todos os tipos usam
 * o mesmo chip neutro — tipo de ato e posição de voto nunca ganham cor de
 * "bom/ruim" (regra de neutralidade do CLAUDE.md).
 */
export default function LinhaDoTempo({ eventos }: { eventos: EventoMandato[] }) {
  const meses: { mes: string; eventos: EventoMandato[] }[] = [];
  for (const e of eventos) {
    const mes = mesAnoBr(e.data);
    const ultimo = meses.at(-1);
    if (ultimo?.mes === mes) ultimo.eventos.push(e);
    else meses.push({ mes, eventos: [e] });
  }

  return (
    <div className="flex flex-col gap-6">
      {meses.map(({ mes, eventos: doMes }) => (
        <section key={mes} aria-label={mes}>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-[var(--muted)]">
            {mes}
          </h3>
          <ol className="flex flex-col gap-2">
            {doMes.map((e) => {
              const hora = horaBr(e.data);
              return (
                <li
                  key={e.id}
                  className="rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-4 py-3"
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="rounded-full bg-[var(--neutral-chip-bg)] px-2 py-0.5 text-xs font-bold text-[var(--neutral-chip)]">
                      {TIPOS_EVENTO[e.tipo].nome}
                    </span>
                    <time dateTime={e.data} className="mono text-xs text-[var(--muted)]">
                      {dataBr(e.data)}
                      {hora ? ` · ${hora}` : ""}
                    </time>
                    <span className="text-xs text-[var(--faint)]">{CASAS[e.casa] ?? e.casa}</span>
                  </div>
                  <p className="mt-1 font-bold break-words">
                    {e.titulo}
                    {e.valor !== undefined && (
                      <span className="mono font-normal"> · {moeda(e.valor)}</span>
                    )}
                  </p>
                  {e.descricao && (
                    <p className="mt-0.5 text-sm break-words text-[var(--muted)]">{e.descricao}</p>
                  )}
                  <p className="mt-1 text-xs text-[var(--faint)]">
                    Fonte:{" "}
                    <a href={e.link} target="_blank" rel="noopener noreferrer" className="underline">
                      {e.fonte}
                    </a>
                  </p>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
