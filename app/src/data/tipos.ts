export type CargoSlug =
  | "presidente"
  | "governador"
  | "senador"
  | "deputado-federal"
  | "deputado-estadual";

export const CARGOS: Record<CargoSlug, { nome: string; executivo: boolean }> = {
  presidente: { nome: "Presidente", executivo: true },
  governador: { nome: "Governador", executivo: true },
  senador: { nome: "Senador", executivo: false },
  "deputado-federal": { nome: "Deputado Federal", executivo: false },
  "deputado-estadual": { nome: "Deputado Estadual", executivo: false },
};

export const CARGOS_ESTADUAIS: CargoSlug[] = [
  "governador",
  "senador",
  "deputado-federal",
  "deputado-estadual",
];

/**
 * Todo dado exibido carrega a origem. Quando não há fonte oficial para um
 * campo, `valor` é null e a UI deve mostrar "não informado" — nunca inferir.
 */
export interface DadoComFonte<T> {
  valor: T | null;
  fonte?: string;
  data?: string;
  link?: string;
}

export interface CandidaturaAnterior {
  ano: string;
  cargo: string;
  uf: string;
  resultado: string;
}

/** Versão leve pra listagens grandes — ver CampoFonte/FichaCandidato pro tipo completo. */
export interface CandidatoResumo {
  id: string;
  numero: string;
  nomeUrna: string;
  partido: string;
  coligacao?: string;
}

export interface Candidato {
  id: string;
  cargo: CargoSlug;
  uf: string; // "BR" para presidente
  nomeUrna: string;
  nomeCompleto: string;
  numero: string;
  partido: string;
  coligacao?: string;
  escolaridade: DadoComFonte<string>;
  situacao: DadoComFonte<string>;
  bensTotal: DadoComFonte<number>;
  receitasTotal: DadoComFonte<number>;
  gastosTotal: DadoComFonte<number>;
  propostaGoverno?: DadoComFonte<string>;
  caminhoPolitico: CandidaturaAnterior[];
  resultado: DadoComFonte<string>;
  /** slug da página de mandato, só para eleitos */
  mandatoId?: string;
}

export type TipoEvento = "voto" | "proposicao" | "despesa";

export const TIPOS_EVENTO: Record<TipoEvento, { nome: string; plural: string }> = {
  voto: { nome: "Voto", plural: "Votos" },
  proposicao: { nome: "Proposição", plural: "Proposições" },
  despesa: { nome: "Despesa", plural: "Despesas" },
};

export const CASAS: Record<string, string> = {
  camara: "Câmara dos Deputados",
  senado: "Senado Federal",
  almg: "Assembleia Legislativa de MG",
  "governo-mg": "Governo de Minas Gerais",
};

/** Um ato oficial na linha do tempo — sempre com a própria fonte. */
export interface EventoMandato {
  id: string;
  tipo: TipoEvento;
  casa: string;
  data: string; // ISO, com ou sem hora
  titulo: string;
  descricao?: string;
  valor?: number;
  fonte: string;
  link: string;
}

export interface MandatoResumo {
  id: string;
  nomeUrna: string;
  cargo: CargoSlug;
  partido: string;
}

export interface Mandato extends MandatoResumo {
  uf: string;
  resultado: string;
  inicio: string;
  fim: string;
  idCamara?: string;
  atualizadoEm: string;
}

export interface ResumoTipoEvento {
  tipo: TipoEvento;
  total: number;
  valorTotal?: number;
  primeiraData: string;
  ultimaData: string;
}
