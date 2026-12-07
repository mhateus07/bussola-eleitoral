import "server-only";
import {
  buscarEventos,
  buscarMandatoPorId,
  buscarMandatosPorUf,
  resumirEventos,
  type MandatoRow,
} from "./db";
import {
  TIPOS_EVENTO,
  type CargoSlug,
  type EventoMandato,
  type Mandato,
  type MandatoResumo,
  type ResumoTipoEvento,
  type TipoEvento,
} from "@/data/tipos";
import { slugCandidato, sqCandidatoDoSlug } from "./slug";

function resumo(row: MandatoRow): MandatoResumo {
  return {
    id: slugCandidato(row.id, row.nome_urna),
    nomeUrna: row.nome_urna,
    cargo: row.cargo as CargoSlug,
    partido: row.partido_sigla,
  };
}

export function listarMandatosPorUf(uf: string): MandatoResumo[] {
  return buscarMandatosPorUf(uf).map(resumo);
}

export function buscarMandatoPorSlug(slug: string): Mandato | undefined {
  const row = buscarMandatoPorId(sqCandidatoDoSlug(slug));
  if (!row) return undefined;
  return {
    ...resumo(row),
    uf: row.uf,
    resultado: row.resultado,
    inicio: row.inicio,
    fim: row.fim,
    idCamara: row.id_camara ?? undefined,
    atualizadoEm: row.atualizado_em,
  };
}

export const EVENTOS_POR_PAGINA = 50;

export function listarEventos(
  mandato: Mandato,
  filtro: { tipo?: TipoEvento; pagina: number },
): EventoMandato[] {
  return buscarEventos(sqCandidatoDoSlug(mandato.id), {
    tipo: filtro.tipo,
    limite: EVENTOS_POR_PAGINA,
    deslocamento: (filtro.pagina - 1) * EVENTOS_POR_PAGINA,
  }).map((e) => ({
    id: e.id,
    tipo: e.tipo as TipoEvento,
    casa: e.casa,
    data: e.data,
    titulo: e.titulo,
    descricao: e.descricao ?? undefined,
    valor: e.valor ?? undefined,
    fonte: e.fonte_nome,
    link: e.fonte_url,
  }));
}

export function resumoDoMandato(mandato: Mandato): {
  porTipo: ResumoTipoEvento[];
  ultimaColeta?: string;
} {
  // ordem fixa dos tipos (a de TIPOS_EVENTO), não a do GROUP BY
  const ordem = Object.keys(TIPOS_EVENTO);
  const linhas = resumirEventos(sqCandidatoDoSlug(mandato.id)).sort(
    (a, b) => ordem.indexOf(a.tipo) - ordem.indexOf(b.tipo),
  );
  return {
    porTipo: linhas.map((l) => ({
      tipo: l.tipo as TipoEvento,
      total: l.total,
      valorTotal: l.valor_total ?? undefined,
      primeiraData: l.primeira_data,
      ultimaData: l.ultima_data,
    })),
    ultimaColeta: linhas.map((l) => l.ultima_coleta).sort().at(-1),
  };
}
