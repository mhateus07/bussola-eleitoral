import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

/**
 * Uma linha por candidatura (chave = SQ_CANDIDATO do TSE).
 *
 * Cada grupo de campo carrega sua própria data de geração porque vem de
 * um arquivo/dataset do TSE baixado separadamente — a UI usa
 * `*_dt_geracao` para montar o "atualizado em..." de cada bloco da ficha
 * (ver CampoFonte no app). Campo null = "não informado" (nunca inferir).
 */
export const candidatos = sqliteTable("candidatos", {
  sqCandidato: text("sq_candidato").primaryKey(),
  cargo: text("cargo").notNull(), // 'presidente' | 'governador'
  uf: text("uf").notNull(), // 'BR' para presidente

  // registro — de consulta_cand
  numero: text("numero").notNull(),
  nomeUrna: text("nome_urna").notNull(),
  nomeCompleto: text("nome_completo").notNull(),
  cpf: text("cpf").notNull(), // uso interno (anti-homônimo); nunca expor cru na API pública
  partidoSigla: text("partido_sigla").notNull(),
  partidoNome: text("partido_nome").notNull(),
  coligacaoNome: text("coligacao_nome"),
  escolaridade: text("escolaridade"),
  situacaoCandidatura: text("situacao_candidatura"),
  // DS_SIT_TOT_TURNO do turno mais recente ("ELEITO POR QP", "SUPLENTE"...);
  // null até a totalização — nunca inferir resultado
  resultado: text("resultado"),
  candDtGeracao: text("cand_dt_geracao").notNull(),

  // bens — de bem_candidato (soma de VR_BEM_CANDIDATO por candidato)
  bensTotal: real("bens_total"),
  bensDtGeracao: text("bens_dt_geracao"),

  // finanças — de prestacao_de_contas_eleitorais_candidatos
  // (despesas ligadas por SQ_PRESTADOR_CONTAS, mapeado via receitas)
  receitasTotal: real("receitas_total"),
  despesasTotal: real("despesas_total"),
  financasDtGeracao: text("financas_dt_geracao"),

  // proposta de governo — PDF oficial rehospedado (só Executivo)
  propostaGovernoArquivo: text("proposta_governo_arquivo"),
  propostaDtGeracao: text("proposta_dt_geracao"),

  atualizadoEm: text("atualizado_em").notNull(),
});

export type CandidatoRow = typeof candidatos.$inferSelect;
export type NovoCandidatoRow = typeof candidatos.$inferInsert;

/**
 * Caminho na política — cruzado por CPF contra ciclos eleitorais
 * anteriores (ver src/ingest/historico.ts). Chave composta porque um
 * mesmo CPF pode ter mais de uma candidatura no mesmo ano só se cargo/uf
 * mudarem (não deveria acontecer, mas a chave protege contra duplicata).
 */
export const candidaturasAnteriores = sqliteTable("candidaturas_anteriores", {
  cpf: text("cpf").notNull(),
  ano: integer("ano").notNull(),
  cargo: text("cargo").notNull(),
  uf: text("uf").notNull(),
  resultado: text("resultado"),
  dtGeracao: text("dt_geracao").notNull(),
});

export type NovaCandidaturaAnteriorRow = typeof candidaturasAnteriores.$inferInsert;

/**
 * Um mandato por eleito (chave = SQ_CANDIDATO da candidatura vencedora).
 * É a tabela de vínculos entre os identificadores de cada fonte: CPF/TSE
 * ↔ Câmara ↔ Senado ↔ ALMG. Vínculo null = ainda não casado (nunca casar
 * só por nome — regra anti-homônimo do CLAUDE.md).
 */
export const mandatos = sqliteTable("mandatos", {
  id: text("id").primaryKey(), // sq_candidato
  cargo: text("cargo").notNull(),
  uf: text("uf").notNull(),
  cpf: text("cpf").notNull(), // uso interno; nunca expor
  nomeUrna: text("nome_urna").notNull(),
  partidoSigla: text("partido_sigla").notNull(),
  resultado: text("resultado").notNull(),
  inicio: text("inicio").notNull(), // data de posse prevista na Constituição
  fim: text("fim").notNull(),
  idCamara: text("id_camara"),
  codSenado: text("cod_senado"),
  idAlmg: text("id_almg"),
  atualizadoEm: text("atualizado_em").notNull(),
});

/**
 * Linha do tempo do mandato: um ato oficial por linha (voto, proposição,
 * despesa...). Cada evento carrega a própria fonte e link (regra 2 do
 * CLAUDE.md). `id` é determinístico por fonte, então reingerir é upsert.
 */
export const eventos = sqliteTable("eventos", {
  id: text("id").primaryKey(),
  mandatoId: text("mandato_id").notNull(),
  casa: text("casa").notNull(), // 'camara' | 'senado' | 'almg' | 'governo-mg'
  tipo: text("tipo").notNull(), // 'voto' | 'proposicao' | 'despesa'
  data: text("data").notNull(), // ISO (YYYY-MM-DD ou com hora)
  titulo: text("titulo").notNull(),
  descricao: text("descricao"),
  valor: real("valor"),
  fonteNome: text("fonte_nome").notNull(),
  fonteUrl: text("fonte_url").notNull(),
  payload: text("payload"), // JSON com os campos crus da fonte
  coletadoEm: text("coletado_em").notNull(),
});

export type NovoEventoRow = typeof eventos.$inferInsert;
