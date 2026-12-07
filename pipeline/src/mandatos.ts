import path from "node:path";
import { fileURLToPath } from "node:url";
import { and, inArray, like } from "drizzle-orm";
import { db, criarSchema, transacao } from "./db/client.js";
import { candidatos, eventos, mandatos, type NovoEventoRow } from "./db/schema.js";
import { PERIODO_MANDATO_2026, type CargoSlug } from "./sources.js";
import {
  eventosDespesas,
  eventosProposicoes,
  eventosVotos,
  mapaCpfIdCamara,
} from "./ingest/camara.js";

/**
 * Pós-eleição: transforma os eleitos de 2026 (já ingeridos por
 * `npm run ingest -- --atualizar`) em mandatos, casa cada um com a Câmara
 * por CPF e coleta a linha do tempo de atos oficiais.
 *
 *   npm run mandatos -- --uf=MG            # eleitos de MG, ano corrente
 *   npm run mandatos -- --uf=MG --ano=2025 # outro ano de atividade
 *
 * Senado e ALMG não expõem CPF — o vínculo deles fica pra uma tabela
 * validada manualmente (nunca casar só por nome).
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");

function argsDe(flag: string): string[] {
  return process.argv
    .slice(2)
    .filter((a) => a.startsWith(flag))
    .map((a) => a.split("=")[1]);
}

async function main() {
  criarSchema();
  const ufs = argsDe("--uf=").map((v) => v.toUpperCase());
  const anoArg = argsDe("--ano=")[0];
  const ano = anoArg ? Number(anoArg) : new Date().getFullYear();
  const agora = new Date().toISOString();

  const filtros = [like(candidatos.resultado, "ELEITO%")];
  if (ufs.length > 0) filtros.push(inArray(candidatos.uf, ufs));
  const eleitos = await db.select().from(candidatos).where(and(...filtros));
  if (eleitos.length === 0) {
    console.log(
      "Nenhum eleito no banco. Rode antes `npm run ingest -- --atualizar` (o resultado só existe no CSV do TSE pós-totalização).",
    );
    return;
  }
  console.log(`→ ${eleitos.length} eleitos${ufs.length ? ` (${ufs.join(", ")})` : ""}.`);

  console.log(`→ Vínculo com a Câmara por CPF (CEAP ${ano - 1}–${ano})...`);
  const cpfParaCamara = await mapaCpfIdCamara(DATA_DIR, [ano - 1, ano]);

  const mandatoPorIdCamara = new Map<string, string>();
  transacao(() => {
    for (const c of eleitos) {
      const periodo = PERIODO_MANDATO_2026[c.cargo as CargoSlug];
      const idCamara = cpfParaCamara.get(c.cpf) ?? null;
      if (idCamara) mandatoPorIdCamara.set(idCamara, c.sqCandidato);
      const valores = {
        cargo: c.cargo,
        uf: c.uf,
        cpf: c.cpf,
        nomeUrna: c.nomeUrna,
        partidoSigla: c.partidoSigla,
        resultado: c.resultado!,
        inicio: periodo.inicio,
        fim: periodo.fim,
        idCamara,
        atualizadoEm: agora,
      };
      db.insert(mandatos)
        .values({ id: c.sqCandidato, ...valores })
        .onConflictDoUpdate({ target: mandatos.id, set: valores })
        .run();
    }
  });
  console.log(`  ${mandatoPorIdCamara.size} eleitos com mandato/atividade na Câmara.`);

  if (mandatoPorIdCamara.size === 0) return;

  console.log(`→ Câmara ${ano}: votos, proposições e cota parlamentar...`);
  const novos: NovoEventoRow[] = [
    ...(await eventosVotos(DATA_DIR, ano, mandatoPorIdCamara, agora)),
    ...(await eventosProposicoes(DATA_DIR, ano, mandatoPorIdCamara, agora)),
    ...(await eventosDespesas(DATA_DIR, ano, mandatoPorIdCamara, agora)),
  ];

  transacao(() => {
    for (const { id, ...resto } of novos) {
      db.insert(eventos)
        .values({ id, ...resto })
        .onConflictDoUpdate({ target: eventos.id, set: resto })
        .run();
    }
  });

  const porTipo = new Map<string, number>();
  for (const e of novos) porTipo.set(e.tipo, (porTipo.get(e.tipo) ?? 0) + 1);
  console.log(
    `\nOK — ${novos.length} eventos (${[...porTipo].map(([t, n]) => `${n} ${t}`).join(", ")}).`,
  );
  const estreantes = eleitos.filter(
    (c) => c.cargo === "deputado-federal" && !cpfParaCamara.has(c.cpf),
  ).length;
  console.log(`  Deputados federais eleitos sem id na Câmara (estreantes; ganham id na posse): ${estreantes}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
