import path from "node:path";
import { baixarZip, extrairZip } from "../lib/download.js";
import { lerCsvTse, normalizarPlaceholder } from "../lib/csv.js";
import { FONTES, type CargoSlug } from "../sources.js";

export interface CandidatoRegistro {
  sqCandidato: string;
  cargo: CargoSlug;
  uf: string;
  numero: string;
  nomeUrna: string;
  nomeCompleto: string;
  cpf: string;
  partidoSigla: string;
  partidoNome: string;
  coligacaoNome: string | null;
  escolaridade: string | null;
  situacaoCandidatura: string | null;
  dtGeracao: string;
}

/**
 * DEPUTADO DISTRITAL só existe no DF (não tem municípios, então a casa
 * legislativa local se chama "distrital", não "estadual") — mapeia pro
 * mesmo slug de deputado-estadual, é o mesmo nível de mandato.
 */
const CARGO_SLUG: Record<string, CargoSlug> = {
  PRESIDENTE: "presidente",
  GOVERNADOR: "governador",
  SENADOR: "senador",
  "DEPUTADO FEDERAL": "deputado-federal",
  "DEPUTADO ESTADUAL": "deputado-estadual",
  "DEPUTADO DISTRITAL": "deputado-estadual",
};

export async function ingerirCandidatos(dataDir: string): Promise<CandidatoRegistro[]> {
  const zipPath = await baixarZip(FONTES.candidatos.zip, path.join(dataDir, "zips"));
  const extractDir = path.join(dataDir, "extraido", "consulta_cand");
  await extrairZip(zipPath, extractDir);

  const csvPath = path.join(extractDir, FONTES.candidatos.csvConsolidado);
  const resultado: CandidatoRegistro[] = [];

  for await (const row of lerCsvTse(csvPath)) {
    const cargoSlug = CARGO_SLUG[row.DS_CARGO];
    if (!cargoSlug) continue;

    resultado.push({
      sqCandidato: row.SQ_CANDIDATO,
      cargo: cargoSlug,
      uf: row.SG_UF,
      numero: row.NR_CANDIDATO,
      nomeUrna: row.NM_URNA_CANDIDATO,
      nomeCompleto: row.NM_CANDIDATO,
      cpf: row.NR_CPF_CANDIDATO,
      partidoSigla: row.SG_PARTIDO,
      partidoNome: row.NM_PARTIDO,
      // "PARTIDO ISOLADO" é o TSE dizendo "não há coligação", não um nome real
      coligacaoNome:
        row.NM_COLIGACAO === "PARTIDO ISOLADO" ? null : normalizarPlaceholder(row.NM_COLIGACAO),
      escolaridade: normalizarPlaceholder(row.DS_GRAU_INSTRUCAO),
      situacaoCandidatura: normalizarPlaceholder(row.DS_SITUACAO_CANDIDATURA),
      dtGeracao: `${row.DT_GERACAO} ${row.HH_GERACAO}`,
    });
  }

  return resultado;
}
