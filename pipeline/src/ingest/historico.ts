import path from "node:path";
import { baixarZip, extrairZip } from "../lib/download.js";
import { lerCsvTse, normalizarPlaceholder } from "../lib/csv.js";

const BASE = "https://cdn.tse.jus.br/estatistica/sead/odsele";

/**
 * Ciclos anteriores a cruzar por CPF pra montar "caminho na política".
 * 2022/2018 = eleições gerais (presidente/governador/senador/deputados);
 * 2020 = municipal (prefeito/vereador). Dá pra estender pra trás depois
 * (2016, 2014...) só adicionando ano nesta lista.
 */
export const ANOS_HISTORICO = [2022, 2020, 2018] as const;

export interface CandidaturaAnteriorRow {
  cpf: string;
  ano: number;
  cargo: string;
  uf: string;
  resultado: string | null;
  turno: number;
  dtGeracao: string;
}

/**
 * Uma linha por (cpf, ano, cargo, uf, turno) do arquivo consolidado do
 * TSE daquele ano. Quando há 2 turnos, guardamos o de maior número —
 * é o resultado mais decidido (ex.: "ELEITO" só aparece no turno final).
 */
export async function ingerirHistorico(
  dataDir: string,
  cpfs: Set<string>,
): Promise<CandidaturaAnteriorRow[]> {
  const resultado = new Map<string, CandidaturaAnteriorRow>();

  for (const ano of ANOS_HISTORICO) {
    const url = `${BASE}/consulta_cand/consulta_cand_${ano}.zip`;
    const zipPath = await baixarZip(url, path.join(dataDir, "zips"));
    const extractDir = path.join(dataDir, "extraido", `consulta_cand_${ano}`);
    await extrairZip(zipPath, extractDir);

    const csvPath = path.join(extractDir, `consulta_cand_${ano}_BRASIL.csv`);
    for await (const row of lerCsvTse(csvPath)) {
      const cpf = row.NR_CPF_CANDIDATO;
      if (!cpfs.has(cpf)) continue;

      const turno = Number(row.NR_TURNO) || 1;
      const chave = `${cpf}|${ano}|${row.DS_CARGO}|${row.SG_UF}`;
      const atual = resultado.get(chave);
      if (atual && atual.turno >= turno) continue;

      resultado.set(chave, {
        cpf,
        ano,
        cargo: row.DS_CARGO,
        uf: row.SG_UF,
        resultado: normalizarPlaceholder(row.DS_SIT_TOT_TURNO),
        turno,
        dtGeracao: `${row.DT_GERACAO} ${row.HH_GERACAO}`,
      });
    }
  }

  return [...resultado.values()];
}
