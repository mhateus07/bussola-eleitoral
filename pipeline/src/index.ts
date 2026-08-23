import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { inArray } from "drizzle-orm";
import { db, criarSchema } from "./db/client.js";
import { candidatos, candidaturasAnteriores } from "./db/schema.js";
import { ingerirCandidatos } from "./ingest/candidatos.js";
import { ingerirBens } from "./ingest/bens.js";
import { ingerirFinancas } from "./ingest/financas.js";
import { ingerirPropostaGoverno, type PropostaPorCandidato } from "./ingest/propostas.js";
import { ingerirHistorico } from "./ingest/historico.js";
import { ufsFase1 } from "./sources.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
mkdirSync(DATA_DIR, { recursive: true });

function parseUfsArg(): string[] {
  const args = process.argv.slice(2);
  const ufs = args
    .filter((a) => a.startsWith("--uf="))
    .map((a) => a.split("=")[1].toUpperCase());
  return ufs.length > 0 ? ufs : [...ufsFase1()];
}

async function main() {
  criarSchema();
  const ufsAlvo = new Set(parseUfsArg());
  console.log(`Ingestão — Fase 1 (Executivo). UFs: ${[...ufsAlvo].join(", ")}`);

  console.log("→ Candidatos (registro, escolaridade, situação)...");
  const todosCandidatos = await ingerirCandidatos(DATA_DIR);
  const registros = todosCandidatos.filter((c) => ufsAlvo.has(c.uf));
  console.log(`  ${registros.length} candidaturas (de ${todosCandidatos.length} no Brasil).`);

  const sqCandidatos = new Set(registros.map((r) => r.sqCandidato));

  console.log("→ Bens declarados...");
  const bens = await ingerirBens(DATA_DIR, sqCandidatos);
  console.log(`  ${bens.size} candidatos com bens declarados.`);

  console.log("→ Finanças de campanha (receitas/despesas)...");
  const financas = await ingerirFinancas(DATA_DIR, sqCandidatos);
  console.log(`  ${financas.size} candidatos com prestação de contas.`);

  console.log("→ Propostas de governo (PDF oficial por UF)...");
  const propostas = new Map<string, PropostaPorCandidato>();
  for (const uf of ufsAlvo) {
    const doUf = await ingerirPropostaGoverno(DATA_DIR, uf, sqCandidatos);
    for (const [sq, v] of doUf) propostas.set(sq, v);
  }
  console.log(`  ${propostas.size} propostas de governo encontradas.`);

  console.log("→ Caminho na política (ciclos anteriores por CPF)...");
  const cpfs = new Set(registros.map((r) => r.cpf));
  const historico = await ingerirHistorico(DATA_DIR, cpfs);
  console.log(`  ${historico.length} candidaturas anteriores encontradas.`);

  const agora = new Date().toISOString();
  let gravados = 0;
  for (const c of registros) {
    const b = bens.get(c.sqCandidato);
    const f = financas.get(c.sqCandidato);
    const p = propostas.get(c.sqCandidato);

    db.insert(candidatos)
      .values({
        sqCandidato: c.sqCandidato,
        cargo: c.cargo,
        uf: c.uf,
        numero: c.numero,
        nomeUrna: c.nomeUrna,
        nomeCompleto: c.nomeCompleto,
        cpf: c.cpf,
        partidoSigla: c.partidoSigla,
        partidoNome: c.partidoNome,
        coligacaoNome: c.coligacaoNome,
        escolaridade: c.escolaridade,
        situacaoCandidatura: c.situacaoCandidatura,
        candDtGeracao: c.dtGeracao,
        bensTotal: b?.total ?? null,
        bensDtGeracao: b?.dtGeracao ?? null,
        receitasTotal: f?.receitasTotal ?? null,
        despesasTotal: f?.despesasTotal ?? null,
        financasDtGeracao: f?.dtGeracao ?? null,
        propostaGovernoArquivo: p?.arquivo ?? null,
        propostaDtGeracao: p?.dtGeracao ?? null,
        atualizadoEm: agora,
      })
      .onConflictDoUpdate({
        target: candidatos.sqCandidato,
        set: {
          cargo: c.cargo,
          uf: c.uf,
          numero: c.numero,
          nomeUrna: c.nomeUrna,
          nomeCompleto: c.nomeCompleto,
          cpf: c.cpf,
          partidoSigla: c.partidoSigla,
          partidoNome: c.partidoNome,
          coligacaoNome: c.coligacaoNome,
          escolaridade: c.escolaridade,
          situacaoCandidatura: c.situacaoCandidatura,
          candDtGeracao: c.dtGeracao,
          bensTotal: b?.total ?? null,
          bensDtGeracao: b?.dtGeracao ?? null,
          receitasTotal: f?.receitasTotal ?? null,
          despesasTotal: f?.despesasTotal ?? null,
          financasDtGeracao: f?.dtGeracao ?? null,
          propostaGovernoArquivo: p?.arquivo ?? null,
          propostaDtGeracao: p?.dtGeracao ?? null,
          atualizadoEm: agora,
        },
      })
      .run();
    gravados++;
  }

  if (cpfs.size > 0) {
    db.delete(candidaturasAnteriores).where(inArray(candidaturasAnteriores.cpf, [...cpfs])).run();
    for (const h of historico) {
      db.insert(candidaturasAnteriores)
        .values({
          cpf: h.cpf,
          ano: h.ano,
          cargo: h.cargo,
          uf: h.uf,
          resultado: h.resultado,
          dtGeracao: h.dtGeracao,
        })
        .run();
    }
  }

  console.log(`\nOK — ${gravados} candidaturas gravadas em ${path.join("pipeline", "data", "bussola.db")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
