const BASE = "https://cdn.tse.jus.br/estatistica/sead/odsele";
export const ANO = 2026;

/** UFs do mapa (27, DF incluso) — mesma lista usada no front (BRMAP). */
export const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS",
  "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC",
  "SP", "SE", "TO",
] as const;

export const FONTES = {
  candidatos: {
    nome: "Portal de Dados Abertos do TSE — Candidatos 2026",
    urlDataset: "https://dadosabertos.tse.jus.br/dataset/candidatos-2026",
    zip: `${BASE}/consulta_cand/consulta_cand_${ANO}.zip`,
    csvConsolidado: `consulta_cand_${ANO}_BRASIL.csv`,
  },
  bens: {
    nome: "Portal de Dados Abertos do TSE — Bens de Candidatos 2026",
    urlDataset: "https://dadosabertos.tse.jus.br/dataset/candidatos-2026",
    zip: `${BASE}/bem_candidato/bem_candidato_${ANO}.zip`,
    csvConsolidado: `bem_candidato_${ANO}_BRASIL.csv`,
  },
  financas: {
    nome: "Portal de Dados Abertos do TSE — Prestação de Contas Eleitorais 2026",
    urlDataset: "https://dadosabertos.tse.jus.br/dataset/prestacao-de-contas-eleitorais-2026",
    zip: `${BASE}/prestacao_contas/prestacao_de_contas_eleitorais_candidatos_${ANO}.zip`,
    receitasConsolidado: `receitas_candidatos_${ANO}_BRASIL.csv`,
    despesasConsolidado: `despesas_pagas_candidatos_${ANO}_BRASIL.csv`,
  },
  propostaGoverno: {
    nome: "Portal de Dados Abertos do TSE — Proposta de Governo 2026",
    urlDataset: "https://dadosabertos.tse.jus.br/dataset/candidatos-2026",
    zipPorUf: (uf: string) => `${BASE}/proposta_governo/proposta_governo_${ANO}_${uf}.zip`,
  },
} as const;

/**
 * Fase 1 (MVP) por docs/conceito.md §7: só Executivo nacional —
 * presidente (UF "BR") e governadores dos 27 estados/DF.
 * Cargos e UFs identificados por texto (DS_CARGO), nunca por código
 * numérico — o TSE não documenta os códigos de forma estável.
 */
export const CARGOS_FASE_1 = ["PRESIDENTE", "GOVERNADOR"] as const;

export function ufsFase1(): readonly string[] {
  return ["BR", ...UFS];
}
