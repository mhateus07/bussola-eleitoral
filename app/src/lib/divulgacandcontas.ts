/**
 * Monta o link direto pra ficha do candidato no DivulgaCandContas (TSE) —
 * a página oficial com registro, situação, bens, propostas e processos
 * do candidato, todos num só lugar. Padrão da URL descoberto navegando
 * o site manualmente (SPA em Angular sem API pública documentada):
 *
 *   #/candidato/{REGIAO}/{UF}/{CODIGO_ELEICAO}/{SQ_CANDIDATO}/{ANO}/{UF}
 *
 * CODIGO_ELEICAO ("20322002026") foi confirmado fixo pra toda a eleição
 * geral 2026 (testado em Governador de 3 regiões diferentes + Presidente
 * com o mesmo valor). Se não resolver mais no futuro (o TSE não garante
 * essa rota), o fallback é linkar pro dataset genérico — ver candidatos.ts.
 */
const ANO_ELEICAO = "2026";
const CODIGO_ELEICAO_GERAL_2026 = "20322002026";

const REGIAO_POR_UF: Record<string, string> = {
  AC: "NORTE", AP: "NORTE", AM: "NORTE", PA: "NORTE", RO: "NORTE", RR: "NORTE", TO: "NORTE",
  AL: "NORDESTE", BA: "NORDESTE", CE: "NORDESTE", MA: "NORDESTE", PB: "NORDESTE",
  PE: "NORDESTE", PI: "NORDESTE", RN: "NORDESTE", SE: "NORDESTE",
  DF: "CENTRO-OESTE", GO: "CENTRO-OESTE", MS: "CENTRO-OESTE", MT: "CENTRO-OESTE",
  ES: "SUDESTE", MG: "SUDESTE", RJ: "SUDESTE", SP: "SUDESTE",
  PR: "SUL", RS: "SUL", SC: "SUL",
  BR: "BRASIL",
};

export function linkDivulgaCandContas(sqCandidato: string, uf: string): string {
  const regiao = REGIAO_POR_UF[uf.toUpperCase()] ?? "BRASIL";
  const ufCode = uf.toUpperCase();
  return `https://divulgacandcontas.tse.jus.br/divulga/#/candidato/${regiao}/${ufCode}/${CODIGO_ELEICAO_GERAL_2026}/${sqCandidato}/${ANO_ELEICAO}/${ufCode}`;
}
