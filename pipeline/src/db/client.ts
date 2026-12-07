import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { drizzle } from "drizzle-orm/sqlite-proxy";
import * as schema from "./schema.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DB_PATH = path.join(__dirname, "..", "..", "data", "bussola.db");
mkdirSync(path.dirname(DB_PATH), { recursive: true });

const sqlite = new DatabaseSync(DB_PATH);
sqlite.exec("PRAGMA journal_mode = WAL;");

/**
 * Não existe driver `node:sqlite` pronto nesta versão do drizzle-orm
 * (só better-sqlite3/bun/op-sqlite, que exigem binário nativo — sem
 * Visual Studio Build Tools nesta máquina não compilam). Usamos o
 * driver `sqlite-proxy`, que aceita qualquer client via callback, e
 * plugamos o `node:sqlite` embutido no Node 22+ nele. `node:sqlite`
 * retorna linhas como objetos; convertê-las para array de valores
 * (via Object.values) porque o `sqlite-proxy` espera modo array.
 */
export const db = drizzle(async (sqlText, params, method) => {
  const stmt = sqlite.prepare(sqlText);
  if (method === "run") {
    stmt.run(...params);
    return { rows: [] };
  }
  const rows = stmt.all(...params) as Record<string, unknown>[];
  return { rows: rows.map((r) => Object.values(r)) };
}, { schema });

/**
 * Fase 1c multiplicou o volume por ~90x (de ~200 pra ~20 mil candidatos
 * com Senador/Deputados) — sem transação, cada insert commita sozinho no
 * WAL e o ingest inteiro fica visivelmente mais lento.
 */
export function transacao(fn: () => void) {
  sqlite.exec("BEGIN");
  try {
    fn();
    sqlite.exec("COMMIT");
  } catch (err) {
    sqlite.exec("ROLLBACK");
    throw err;
  }
}

export function criarSchema() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS candidatos (
      sq_candidato TEXT PRIMARY KEY,
      cargo TEXT NOT NULL,
      uf TEXT NOT NULL,
      numero TEXT NOT NULL,
      nome_urna TEXT NOT NULL,
      nome_completo TEXT NOT NULL,
      cpf TEXT NOT NULL,
      partido_sigla TEXT NOT NULL,
      partido_nome TEXT NOT NULL,
      coligacao_nome TEXT,
      escolaridade TEXT,
      situacao_candidatura TEXT,
      resultado TEXT,
      cand_dt_geracao TEXT NOT NULL,
      bens_total REAL,
      bens_dt_geracao TEXT,
      receitas_total REAL,
      despesas_total REAL,
      financas_dt_geracao TEXT,
      proposta_governo_arquivo TEXT,
      proposta_dt_geracao TEXT,
      atualizado_em TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS candidaturas_anteriores (
      cpf TEXT NOT NULL,
      ano INTEGER NOT NULL,
      cargo TEXT NOT NULL,
      uf TEXT NOT NULL,
      resultado TEXT,
      dt_geracao TEXT NOT NULL,
      PRIMARY KEY (cpf, ano, cargo, uf)
    );

    CREATE TABLE IF NOT EXISTS mandatos (
      id TEXT PRIMARY KEY,
      cargo TEXT NOT NULL,
      uf TEXT NOT NULL,
      cpf TEXT NOT NULL,
      nome_urna TEXT NOT NULL,
      partido_sigla TEXT NOT NULL,
      resultado TEXT NOT NULL,
      inicio TEXT NOT NULL,
      fim TEXT NOT NULL,
      id_camara TEXT,
      cod_senado TEXT,
      id_almg TEXT,
      atualizado_em TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS eventos (
      id TEXT PRIMARY KEY,
      mandato_id TEXT NOT NULL,
      casa TEXT NOT NULL,
      tipo TEXT NOT NULL,
      data TEXT NOT NULL,
      titulo TEXT NOT NULL,
      descricao TEXT,
      valor REAL,
      fonte_nome TEXT NOT NULL,
      fonte_url TEXT NOT NULL,
      payload TEXT,
      coletado_em TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS eventos_mandato_data ON eventos (mandato_id, data DESC);
  `);

  // bancos criados antes da coluna `resultado` (eleitos 2026) existir
  const colunas = sqlite.prepare("PRAGMA table_info(candidatos)").all() as { name: string }[];
  if (!colunas.some((c) => c.name === "resultado")) {
    sqlite.exec("ALTER TABLE candidatos ADD COLUMN resultado TEXT");
  }
}
