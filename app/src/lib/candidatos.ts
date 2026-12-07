import "server-only";
import type { CandidatoRow } from "./db";
import {
  buscarCandidatoPorSq,
  buscarCandidatos,
  buscarHistoricoPorCpf,
  buscarResumoCandidatos,
} from "./db";
import type { Candidato, CandidatoResumo, CandidaturaAnterior, CargoSlug } from "@/data/tipos";
import { slugCandidato, sqCandidatoDoSlug } from "./slug";
import { linkDivulgaCandContas } from "./divulgacandcontas";
import { resultadoLegivel } from "./resultado";

function titleCase(texto: string): string {
  return texto
    .toLowerCase()
    .split(" ")
    .map((p) => (p.length > 2 ? p[0].toUpperCase() + p.slice(1) : p))
    .join(" ");
}

// nome da fonte por seção; o link vai sempre pra ficha do candidato no
// DivulgaCandContas (mesma página tem registro, bens, contas e propostas —
// ver linkDivulgaCandContas), não pro dataset genérico em lote.
const FONTE_CANDIDATOS_NOME = "TSE — DivulgaCandContas (ficha oficial do candidato)";
const FONTE_BENS_NOME = "TSE — DivulgaCandContas — Bens do Candidato";
const FONTE_FINANCAS_NOME = "TSE — DivulgaCandContas — Prestação de Contas";
const FONTE_PROPOSTA_NOME = "TSE — Proposta de Governo (documento oficial)";

function formatarDataHora(dtGeracao: string | null): string | undefined {
  if (!dtGeracao) return undefined;
  // formato do TSE: "23/08/2026 08:30:46" — já vem em pt-BR, só normaliza pra ISO-ish
  const [data] = dtGeracao.split(" ");
  const [d, m, y] = data.split("/");
  if (!d || !m || !y) return undefined;
  return `${y}-${m}-${d}`;
}

export function mapRowParaCandidato(row: CandidatoRow, incluirHistorico = false): Candidato {
  const caminhoPolitico: CandidaturaAnterior[] = incluirHistorico
    ? buscarHistoricoPorCpf(row.cpf).map((h) => ({
        ano: String(h.ano),
        cargo: titleCase(h.cargo),
        uf: h.uf,
        resultado: h.resultado ? titleCase(h.resultado) : "Resultado não informado",
      }))
    : [];

  const linkFicha = linkDivulgaCandContas(row.sq_candidato, row.uf);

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
      fonte: FONTE_CANDIDATOS_NOME,
      link: linkFicha,
      data: formatarDataHora(row.cand_dt_geracao),
    },
    situacao: {
      valor: row.situacao_candidatura,
      fonte: FONTE_CANDIDATOS_NOME,
      link: linkFicha,
      data: formatarDataHora(row.cand_dt_geracao),
    },
    bensTotal: {
      valor: row.bens_total,
      fonte: FONTE_BENS_NOME,
      link: linkFicha,
      data: formatarDataHora(row.bens_dt_geracao),
    },
    receitasTotal: {
      valor: row.receitas_total,
      fonte: FONTE_FINANCAS_NOME,
      link: linkFicha,
      data: formatarDataHora(row.financas_dt_geracao),
    },
    gastosTotal: {
      valor: row.despesas_total,
      fonte: FONTE_FINANCAS_NOME,
      link: linkFicha,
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
    caminhoPolitico,
    resultado: {
      valor: row.resultado ? resultadoLegivel(row.resultado) : null,
      fonte: FONTE_CANDIDATOS_NOME,
      link: linkFicha,
      data: formatarDataHora(row.cand_dt_geracao),
    },
    mandatoId: row.resultado?.startsWith("ELEITO")
      ? slugCandidato(row.sq_candidato, row.nome_urna)
      : undefined,
  };
}

export function listarResumoCandidatos(filtro: {
  uf?: string;
  cargo?: string;
}): CandidatoResumo[] {
  return buscarResumoCandidatos(filtro).map((row) => ({
    id: slugCandidato(row.sq_candidato, row.nome_urna),
    numero: row.numero,
    nomeUrna: row.nome_urna,
    partido: `${row.partido_sigla} — ${row.partido_nome}`,
    coligacao: row.coligacao_nome ?? undefined,
  }));
}

export function listarCandidatosPresidente(): Candidato[] {
  return buscarCandidatos({ uf: "BR", cargo: "presidente" }).map((row) => mapRowParaCandidato(row));
}

export function buscarCandidatoPorSlug(slug: string): Candidato | undefined {
  const sq = sqCandidatoDoSlug(slug);
  const row = buscarCandidatoPorSq(sq);
  return row ? mapRowParaCandidato(row, true) : undefined;
}
