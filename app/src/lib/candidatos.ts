import "server-only";
import type { CandidatoRow } from "./db";
import { buscarCandidatoPorSq, buscarCandidatos } from "./db";
import type { Candidato, CargoSlug } from "@/data/tipos";
import { slugCandidato, sqCandidatoDoSlug } from "./slug";

const FONTE_CANDIDATOS = {
  nome: "Portal de Dados Abertos do TSE — Candidatos 2026",
  link: "https://dadosabertos.tse.jus.br/dataset/candidatos-2026",
};
const FONTE_BENS = {
  nome: "Portal de Dados Abertos do TSE — Bens de Candidatos 2026",
  link: "https://dadosabertos.tse.jus.br/dataset/candidatos-2026",
};
const FONTE_FINANCAS = {
  nome: "Portal de Dados Abertos do TSE — Prestação de Contas Eleitorais 2026",
  link: "https://dadosabertos.tse.jus.br/dataset/prestacao-de-contas-eleitorais-2026",
};
const FONTE_PROPOSTA_NOME = "TSE — Proposta de Governo (documento oficial)";

function formatarDataHora(dtGeracao: string | null): string | undefined {
  if (!dtGeracao) return undefined;
  // formato do TSE: "23/08/2026 08:30:46" — já vem em pt-BR, só normaliza pra ISO-ish
  const [data] = dtGeracao.split(" ");
  const [d, m, y] = data.split("/");
  if (!d || !m || !y) return undefined;
  return `${y}-${m}-${d}`;
}

export function mapRowParaCandidato(row: CandidatoRow): Candidato {
  return {
    id: slugCandidato(row.sq_candidato, row.nome_urna),
    cargo: row.cargo as CargoSlug,
    uf: row.uf,
    nomeUrna: row.nome_urna,
    nomeCompleto: row.nome_completo,
    numero: row.numero,
    partido: `${row.partido_sigla} — ${row.partido_nome}`,
    coligacao: row.coligacao_nome ?? undefined,
    escolaridade: {
      valor: row.escolaridade,
      fonte: FONTE_CANDIDATOS.nome,
      link: FONTE_CANDIDATOS.link,
      data: formatarDataHora(row.cand_dt_geracao),
    },
    situacao: {
      valor: row.situacao_candidatura,
      fonte: FONTE_CANDIDATOS.nome,
      link: FONTE_CANDIDATOS.link,
      data: formatarDataHora(row.cand_dt_geracao),
    },
    bensTotal: {
      valor: row.bens_total,
      fonte: FONTE_BENS.nome,
      link: FONTE_BENS.link,
      data: formatarDataHora(row.bens_dt_geracao),
    },
    receitasTotal: {
      valor: row.receitas_total,
      fonte: FONTE_FINANCAS.nome,
      link: FONTE_FINANCAS.link,
      data: formatarDataHora(row.financas_dt_geracao),
    },
    gastosTotal: {
      valor: row.despesas_total,
      fonte: FONTE_FINANCAS.nome,
      link: FONTE_FINANCAS.link,
      data: formatarDataHora(row.financas_dt_geracao),
    },
    propostaGoverno: row.proposta_governo_arquivo
      ? {
          valor: "Documento oficial (PDF)",
          fonte: FONTE_PROPOSTA_NOME,
          link: `/api/propostas/${row.proposta_governo_arquivo}`,
          data: row.proposta_dt_geracao?.slice(0, 10),
        }
      : { valor: null, fonte: FONTE_PROPOSTA_NOME },
    caminhoPolitico: [],
  };
}

export function listarCandidatos(filtro: { uf?: string; cargo?: string }): Candidato[] {
  return buscarCandidatos(filtro).map(mapRowParaCandidato);
}

export function listarCandidatosPresidente(): Candidato[] {
  return buscarCandidatos({ uf: "BR", cargo: "presidente" }).map(mapRowParaCandidato);
}

export function buscarCandidatoPorSlug(slug: string): Candidato | undefined {
  const sq = sqCandidatoDoSlug(slug);
  const row = buscarCandidatoPorSq(sq);
  return row ? mapRowParaCandidato(row) : undefined;
}
