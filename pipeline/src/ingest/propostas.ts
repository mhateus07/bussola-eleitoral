import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { baixarZip, extrairZip } from "../lib/download.js";
import { FONTES } from "../sources.js";

export interface PropostaPorCandidato {
  arquivo: string; // caminho relativo dentro de pipeline/data/extraido/proposta_governo
  dtGeracao: string;
}

/**
 * Proposta de governo é um PDF por candidato, não texto — não extraímos
 * conteúdo (evita qualquer resumo não rotulado). Guardamos só o caminho
 * do PDF oficial; a data de geração vem do mtime do zip (o dataset não
 * expõe DT_GERACAO por PDF individual).
 */
export async function ingerirPropostaGoverno(
  dataDir: string,
  uf: string,
  sqCandidatos: Set<string>,
): Promise<Map<string, PropostaPorCandidato>> {
  const url = FONTES.propostaGoverno.zipPorUf(uf);
  const zipPath = await baixarZip(url, path.join(dataDir, "zips"));
  const extractDir = path.join(dataDir, "extraido", "proposta_governo", uf);
  await extrairZip(zipPath, extractDir);

  const pastaUf = path.join(extractDir, uf);
  const resultado = new Map<string, PropostaPorCandidato>();
  if (!existsSync(pastaUf)) return resultado;

  const dtGeracao = statSync(zipPath).mtime.toISOString();

  for (const arquivo of readdirSync(pastaUf)) {
    if (!arquivo.toLowerCase().endsWith(".pdf")) continue;
    const sq = [...sqCandidatos].find((id) => arquivo.includes(id));
    if (!sq) continue;
    resultado.set(sq, {
      // sempre "/" (mesmo no Windows) — este caminho vira segmento de URL
      // na rota que serve o PDF, não um path de filesystem
      arquivo: ["proposta_governo", uf, uf, arquivo].join("/"),
      dtGeracao,
    });
  }

  return resultado;
}
