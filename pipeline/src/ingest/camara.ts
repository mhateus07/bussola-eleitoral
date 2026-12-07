import path from "node:path";
import { baixarZip, extrairZip } from "../lib/download.js";
import { lerCsvTse } from "../lib/csv.js";
import { FONTES_CAMARA } from "../sources.js";
import type { NovoEventoRow } from "../db/schema.js";

const FONTE = FONTES_CAMARA.nome;

function numero(v: string | undefined): number | null {
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** Os arquivos diários mudam todo dia — sempre baixar de novo. */
async function baixarCsv(url: string, dataDir: string): Promise<string> {
  return baixarZip(url, path.join(dataDir, "camara"), { forcar: true });
}

/**
 * CPF → id do deputado na Câmara, a partir da CEAP dos anos pedidos.
 * Só cobre quem lançou despesa no período (na prática, todo deputado em
 * exercício); eleitos novos só ganham id a partir da posse.
 */
export async function mapaCpfIdCamara(dataDir: string, anos: number[]): Promise<Map<string, string>> {
  const mapa = new Map<string, string>();
  for (const ano of anos) {
    const zipPath = await baixarZip(FONTES_CAMARA.ceap(ano), path.join(dataDir, "camara"), {
      forcar: true,
    });
    const dir = path.join(dataDir, "extraido", "camara_ceap");
    await extrairZip(zipPath, dir);
    for await (const row of lerCsvTse(path.join(dir, `Ano-${ano}.csv`), ";", "utf8")) {
      if (row.cpf && row.ideCadastro) mapa.set(row.cpf, row.ideCadastro);
    }
  }
  return mapa;
}

/**
 * Despesas da cota parlamentar (CEAP). Valor é o líquido (`vlrLiquido`);
 * restituições aparecem negativas, como na fonte — não "corrigir".
 */
export async function eventosDespesas(
  dataDir: string,
  ano: number,
  mandatoPorIdCamara: Map<string, string>,
  coletadoEm: string,
): Promise<NovoEventoRow[]> {
  const csv = path.join(dataDir, "extraido", "camara_ceap", `Ano-${ano}.csv`);
  const eventos: NovoEventoRow[] = [];
  const ocorrencias = new Map<string, number>();
  for await (const row of lerCsvTse(csv, ";", "utf8")) {
    const mandatoId = mandatoPorIdCamara.get(row.ideCadastro);
    if (!mandatoId) continue;
    // A CEAP não tem chave única por linha: um documento pode ser rateado
    // entre subcotas, ter linha de ajuste com valor 0, e a telefonia paga
    // direto pela Câmara vem sem documento (ideDocumento "0"), várias
    // linhas iguais no mês. Chave = documento (ou mês, se não houver) +
    // subcota + nº de ocorrência na ordem do arquivo.
    const doc =
      row.ideDocumento && row.ideDocumento !== "0"
        ? row.ideDocumento
        : `sem-doc:${row.numAno}-${row.numMes}`;
    const base = `${row.ideCadastro}:${doc}:${row.numSubCota}`;
    const n = (ocorrencias.get(base) ?? 0) + 1;
    ocorrencias.set(base, n);
    eventos.push({
      id: `camara-despesa:${base}:${n}`,
      mandatoId,
      casa: "camara",
      tipo: "despesa",
      data: row.datEmissao ? row.datEmissao.slice(0, 10) : `${row.numAno}-${row.numMes.padStart(2, "0")}-01`,
      titulo: row.txtDescricao,
      descricao: row.txtFornecedor || null,
      valor: numero(row.vlrLiquido),
      fonteNome: `${FONTE} — Cota para o Exercício da Atividade Parlamentar`,
      fonteUrl: row.urlDocumento || FONTES_CAMARA.paginaDeputado(row.ideCadastro),
      payload: JSON.stringify({
        fornecedorDocumento: row.txtCNPJCPF,
        valorDocumento: numero(row.vlrDocumento),
        valorGlosa: numero(row.vlrGlosa),
        especificacao: row.txtDescricaoEspecificacao || null,
      }),
      coletadoEm,
    });
  }
  return eventos;
}

/**
 * Votos nominais em plenário e comissões. Votação simbólica não tem voto
 * individual e não aparece aqui — a UI não deve sugerir ausência por isso.
 */
export async function eventosVotos(
  dataDir: string,
  ano: number,
  mandatoPorIdCamara: Map<string, string>,
  coletadoEm: string,
): Promise<NovoEventoRow[]> {
  const votacoes = new Map<string, Record<string, string>>();
  for await (const row of lerCsvTse(await baixarCsv(FONTES_CAMARA.votacoes(ano), dataDir), ";", "utf8")) {
    votacoes.set(row.id, row);
  }
  // votação → proposição votada (o campo da própria votação vem "0" na
  // maioria das votações de plenário); uma votação pode tocar várias
  // proposições — fica a primeira, que é a principal
  const proposicaoDaVotacao = new Map<string, Record<string, string>>();
  for await (const row of lerCsvTse(
    await baixarCsv(FONTES_CAMARA.votacoesProposicoes(ano), dataDir),
    ";",
    "utf8",
  )) {
    if (!proposicaoDaVotacao.has(row.idVotacao)) proposicaoDaVotacao.set(row.idVotacao, row);
  }

  const eventos: NovoEventoRow[] = [];
  for await (const row of lerCsvTse(await baixarCsv(FONTES_CAMARA.votos(ano), dataDir), ";", "utf8")) {
    const mandatoId = mandatoPorIdCamara.get(row.deputado_id);
    if (!mandatoId) continue;
    const v = votacoes.get(row.idVotacao);
    const p = proposicaoDaVotacao.get(row.idVotacao);
    const idProposicao = p?.proposicao_id || v?.ultimaApresentacaoProposicao_idProposicao;
    const temProposicao = idProposicao && idProposicao !== "0";
    eventos.push({
      id: `camara-voto:${row.idVotacao}:${row.deputado_id}`,
      mandatoId,
      casa: "camara",
      tipo: "voto",
      data: row.dataHoraVoto || v?.dataHoraRegistro || v?.data || "",
      titulo: `Votou "${row.voto}"`,
      descricao:
        [p?.proposicao_titulo, v?.descricao].filter(Boolean).join(" — ") || null,
      valor: null,
      fonteNome: `${FONTE} — Votações`,
      fonteUrl: temProposicao ? FONTES_CAMARA.paginaProposicao(idProposicao) : row.uriVotacao,
      payload: JSON.stringify({
        idVotacao: row.idVotacao,
        voto: row.voto,
        orgao: v?.siglaOrgao ?? null,
        proposicao: p?.proposicao_titulo || v?.ultimaApresentacaoProposicao_descricao || null,
        ementa: p?.proposicao_ementa || null,
        votosSim: numero(v?.votosSim),
        votosNao: numero(v?.votosNao),
        votosOutros: numero(v?.votosOutros),
      }),
      coletadoEm,
    });
  }
  return eventos;
}

/** Proposições em que o deputado assina como autor (proponente) ou coautor. */
export async function eventosProposicoes(
  dataDir: string,
  ano: number,
  mandatoPorIdCamara: Map<string, string>,
  coletadoEm: string,
): Promise<NovoEventoRow[]> {
  const autorias: { idProposicao: string; idDeputado: string; ordem: string }[] = [];
  for await (const row of lerCsvTse(
    await baixarCsv(FONTES_CAMARA.proposicoesAutores(ano), dataDir),
    ";",
    "utf8",
  )) {
    if (mandatoPorIdCamara.has(row.idDeputadoAutor)) {
      autorias.push({
        idProposicao: row.idProposicao,
        idDeputado: row.idDeputadoAutor,
        ordem: row.ordemAssinatura,
      });
    }
  }
  const idsProposicao = new Set(autorias.map((a) => a.idProposicao));

  const proposicoes = new Map<string, Record<string, string>>();
  for await (const row of lerCsvTse(await baixarCsv(FONTES_CAMARA.proposicoes(ano), dataDir), ";", "utf8")) {
    if (idsProposicao.has(row.id)) proposicoes.set(row.id, row);
  }

  const eventos: NovoEventoRow[] = [];
  for (const a of autorias) {
    const p = proposicoes.get(a.idProposicao);
    if (!p) continue;
    const papel = a.ordem === "1" ? "Apresentou" : "Coassinou";
    eventos.push({
      id: `camara-proposicao:${a.idProposicao}:${a.idDeputado}`,
      mandatoId: mandatoPorIdCamara.get(a.idDeputado)!,
      casa: "camara",
      tipo: "proposicao",
      data: p.dataApresentacao,
      titulo: `${papel} ${p.siglaTipo} ${p.numero}/${p.ano}`,
      descricao: p.ementa || null,
      valor: null,
      fonteNome: `${FONTE} — Proposições`,
      fonteUrl: FONTES_CAMARA.paginaProposicao(a.idProposicao),
      payload: JSON.stringify({
        siglaTipo: p.siglaTipo,
        descricaoTipo: p.descricaoTipo,
        ordemAssinatura: Number(a.ordem),
        situacao: p.ultimoStatus_descricaoSituacao || null,
        inteiroTeor: p.urlInteiroTeor || null,
      }),
      coletadoEm,
    });
  }
  return eventos;
}
