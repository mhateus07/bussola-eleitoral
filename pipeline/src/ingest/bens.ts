import path from "node:path";
import { baixarZip, extrairZip } from "../lib/download.js";
import { lerCsvTse, parseValorTse } from "../lib/csv.js";
import { FONTES } from "../sources.js";

export interface BensPorCandidato {
  total: number;
  dtGeracao: string;
}

/** Soma VR_BEM_CANDIDATO por SQ_CANDIDATO, só para os candidatos em `sqCandidatos`. */
export async function ingerirBens(
  dataDir: string,
  sqCandidatos: Set<string>,
): Promise<Map<string, BensPorCandidato>> {
  const zipPath = await baixarZip(FONTES.bens.zip, path.join(dataDir, "zips"));
  const extractDir = path.join(dataDir, "extraido", "bem_candidato");
  await extrairZip(zipPath, extractDir);

  const csvPath = path.join(extractDir, FONTES.bens.csvConsolidado);
  const totais = new Map<string, BensPorCandidato>();

  for await (const row of lerCsvTse(csvPath)) {
    const sq = row.SQ_CANDIDATO;
    if (!sqCandidatos.has(sq)) continue;

    const valor = parseValorTse(row.VR_BEM_CANDIDATO) ?? 0;
    const dtGeracao = `${row.DT_GERACAO} ${row.HH_GERACAO}`;
    const atual = totais.get(sq);
    if (atual) {
      atual.total += valor;
    } else {
      totais.set(sq, { total: valor, dtGeracao });
    }
  }

  return totais;
}
