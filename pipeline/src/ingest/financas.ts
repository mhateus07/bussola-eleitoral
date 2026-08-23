import path from "node:path";
import { baixarZip, extrairZip } from "../lib/download.js";
import { lerCsvTse, parseValorTse } from "../lib/csv.js";
import { FONTES } from "../sources.js";

export interface FinancasPorCandidato {
  receitasTotal: number;
  despesasTotal: number;
  dtGeracao: string;
}

/**
 * `despesas_pagas_candidatos` só tem SQ_PRESTADOR_CONTAS, não SQ_CANDIDATO.
 * O vínculo candidato <-> prestador de contas vem de `receitas_candidatos`,
 * que carrega os dois na mesma linha — por isso lemos receitas primeiro
 * para montar esse mapa antes de somar despesas.
 */
export async function ingerirFinancas(
  dataDir: string,
  sqCandidatos: Set<string>,
): Promise<Map<string, FinancasPorCandidato>> {
  const zipPath = await baixarZip(FONTES.financas.zip, path.join(dataDir, "zips"));
  const extractDir = path.join(dataDir, "extraido", "prestacao_contas");
  await extrairZip(zipPath, extractDir);

  const resultado = new Map<string, FinancasPorCandidato>();
  const prestadorParaCandidato = new Map<string, string>();

  const receitasCsv = path.join(extractDir, FONTES.financas.receitasConsolidado);
  for await (const row of lerCsvTse(receitasCsv)) {
    const sq = row.SQ_CANDIDATO;
    if (!sqCandidatos.has(sq)) continue;

    prestadorParaCandidato.set(row.SQ_PRESTADOR_CONTAS, sq);
    const valor = parseValorTse(row.VR_RECEITA) ?? 0;
    const dtGeracao = `${row.DT_GERACAO} ${row.HH_GERACAO}`;
    const atual = resultado.get(sq);
    if (atual) {
      atual.receitasTotal += valor;
    } else {
      resultado.set(sq, { receitasTotal: valor, despesasTotal: 0, dtGeracao });
    }
  }

  const despesasCsv = path.join(extractDir, FONTES.financas.despesasConsolidado);
  for await (const row of lerCsvTse(despesasCsv)) {
    const sq = prestadorParaCandidato.get(row.SQ_PRESTADOR_CONTAS);
    if (!sq) continue;

    const valor = parseValorTse(row.VR_PAGTO_DESPESA) ?? 0;
    const entry = resultado.get(sq);
    if (entry) entry.despesasTotal += valor;
  }

  return resultado;
}
