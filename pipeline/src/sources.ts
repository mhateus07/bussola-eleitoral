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

export type CargoSlug =
  | "presidente"
  | "governador"
  | "senador"
  | "deputado-federal"
  | "deputado-estadual";

/**
 * Escopo coberto até agora (Fase 1 + 1c, docs/conceito.md §7): Executivo
 * nacional (presidente, UF "BR") + Legislativo/Executivo estadual (os 27
 * estados/DF). Cargos identificados por texto (DS_CARGO), nunca por
 * código numérico — o TSE não documenta os códigos de forma estável.
 * Falta só a camada sensível (Fase 1b, exige validação jurídica antes).
 */
export function ufsCobertas(): readonly string[] {
  return ["BR", ...UFS];
}
