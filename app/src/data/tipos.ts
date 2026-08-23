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
}
