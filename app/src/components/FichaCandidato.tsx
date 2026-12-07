import Link from "next/link";
import { CARGOS, type Candidato } from "@/data/tipos";
import CampoFonte from "./CampoFonte";

const moeda = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function FichaCandidato({ candidato }: { candidato: Candidato }) {
  const c = candidato;
  return (
    <div className="flex flex-col gap-8">
      <header className="flex items-start gap-4">
        <span className="mono flex h-14 min-w-14 flex-none items-center justify-center rounded-full bg-[var(--brand-soft)] px-2 text-base font-bold text-[var(--brand-ink)]">
          {c.numero}
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl break-words">{c.nomeUrna}</h1>
          <p className="text-[var(--muted)]">
            {c.nomeCompleto} · {CARGOS[c.cargo].nome}
            {c.uf !== "BR" ? ` — ${c.uf}` : ""}
          </p>
          <p className="text-sm text-[var(--muted)]">
            {c.partido}
            {c.coligacao ? ` · ${c.coligacao}` : ""}
          </p>
        </div>
      </header>

      {c.mandatoId && (
        <Link
          href={`/mandato/${c.mandatoId}`}
          className="flex items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--brand)] bg-[var(--brand-soft)] px-4 py-3 transition-colors hover:border-[var(--brand-strong)]"
        >
          <span className="font-bold text-[var(--brand-ink)]">Acompanhar mandato</span>
          <span className="flex-none text-sm font-bold text-[var(--brand-ink)]">→</span>
        </Link>
      )}

      <section>
        <h2 className="mb-2 text-base">Registro e situação</h2>
        <div className="rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-4">
          <CampoFonte label="Resultado da eleição" dado={c.resultado} />
          <CampoFonte label="Situação da candidatura" dado={c.situacao} />
          <CampoFonte label="Escolaridade" dado={c.escolaridade} />
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-base">Bens e finanças de campanha</h2>
        <div className="rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-4">
          <CampoFonte label="Bens declarados (total)" dado={c.bensTotal} formatar={moeda} />
          <CampoFonte label="Receitas de campanha (total)" dado={c.receitasTotal} formatar={moeda} />
          <CampoFonte label="Despesas de campanha (total)" dado={c.gastosTotal} formatar={moeda} />
        </div>
      </section>

      {CARGOS[c.cargo].executivo && c.propostaGoverno && (
        <section>
          <h2 className="mb-2 text-base">Proposta de governo</h2>
          <div className="rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-4">
            <CampoFonte label="Documento oficial" dado={c.propostaGoverno} />
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-2 text-base">Caminho na política</h2>
        {c.caminhoPolitico.length === 0 ? (
          <p className="italic text-[var(--faint)]">Não informado</p>
        ) : (
          <>
            <ul className="flex flex-col gap-2">
              {c.caminhoPolitico.map((item, i) => (
                <li
                  key={i}
                  className="flex items-baseline gap-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-4 py-2"
                >
                  <span className="mono text-sm font-bold text-[var(--brand-ink)]">
                    {item.ano}
                  </span>
                  <span>
                    {item.cargo}
                    {item.uf !== c.uf ? ` — ${item.uf}` : ""} — {item.resultado}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-[var(--faint)]">
              Fonte:{" "}
              <a
                href="https://dadosabertos.tse.jus.br/dataset/candidatos-2026"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Portal de Dados Abertos do TSE
              </a>{" "}
              — candidaturas de pleitos anteriores (2018, 2020, 2022) cruzadas por CPF.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
