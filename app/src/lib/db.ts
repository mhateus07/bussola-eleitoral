import "server-only";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";

/**
 * Lê o mesmo SQLite que o pipeline (pipeline/) escreve — repositórios
 * irmãos no monorepo, sem API entre os dois por enquanto. Quando isso
 * virar Postgres na VPS, essa é a única peça que muda.
 */
const DB_PATH = path.join(process.cwd(), "..", "pipeline", "data", "bussola.db");

let dbInstance: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(DB_PATH, { readOnly: true });
  }
  return dbInstance;
}

export interface CandidatoRow {
  sq_candidato: string;
  cargo: string;
  uf: string;
  numero: string;
  nome_urna: string;
  nome_completo: string;
  cpf: string;
  partido_sigla: string;
  partido_nome: string;
  coligacao_nome: string | null;
  escolaridade: string | null;
  situacao_candidatura: string | null;
  cand_dt_geracao: string;
  bens_total: number | null;
  bens_dt_geracao: string | null;
  receitas_total: number | null;
  despesas_total: number | null;
  financas_dt_geracao: string | null;
  proposta_governo_arquivo: string | null;
  proposta_dt_geracao: string | null;
  atualizado_em: string;
}

export function buscarCandidatos(filtro: { uf?: string; cargo?: string } = {}): CandidatoRow[] {
  let sql = "SELECT * FROM candidatos WHERE 1=1";
  const params: string[] = [];
  if (filtro.uf) {
    sql += " AND uf = ?";
    params.push(filtro.uf.toUpperCase());
  }
  if (filtro.cargo) {
    sql += " AND cargo = ?";
    params.push(filtro.cargo);
  }
  sql += " ORDER BY CAST(numero AS INTEGER)";
  return getDb().prepare(sql).all(...params) as unknown as CandidatoRow[];
}

export interface CandidatoResumoRow {
  sq_candidato: string;
  numero: string;
  nome_urna: string;
  partido_sigla: string;
  partido_nome: string;
  coligacao_nome: string | null;
}

/**
 * Versão leve pra listagens grandes (Deputado Estadual de SP passa de
 * 1400 candidatos) — sem os campos de fonte/data que só a ficha usa.
 */
export function buscarResumoCandidatos(filtro: {
  uf?: string;
  cargo?: string;
}): CandidatoResumoRow[] {
  let sql =
    "SELECT sq_candidato, numero, nome_urna, partido_sigla, partido_nome, coligacao_nome FROM candidatos WHERE 1=1";
  const params: string[] = [];
  if (filtro.uf) {
    sql += " AND uf = ?";
    params.push(filtro.uf.toUpperCase());
  }
  if (filtro.cargo) {
    sql += " AND cargo = ?";
    params.push(filtro.cargo);
  }
  sql += " ORDER BY CAST(numero AS INTEGER)";
  return getDb().prepare(sql).all(...params) as unknown as CandidatoResumoRow[];
}

export function buscarCandidatoPorSq(sqCandidato: string): CandidatoRow | undefined {
  return getDb()
    .prepare("SELECT * FROM candidatos WHERE sq_candidato = ?")
    .get(sqCandidato) as CandidatoRow | undefined;
}

export interface CandidaturaAnteriorRow {
  ano: number;
  cargo: string;
  uf: string;
  resultado: string | null;
}

export function buscarHistoricoPorCpf(cpf: string): CandidaturaAnteriorRow[] {
  return getDb()
    .prepare(
      "SELECT ano, cargo, uf, resultado FROM candidaturas_anteriores WHERE cpf = ? ORDER BY ano DESC",
    )
    .all(cpf) as unknown as CandidaturaAnteriorRow[];
}
