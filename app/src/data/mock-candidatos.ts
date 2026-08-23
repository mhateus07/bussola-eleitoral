import type { Candidato } from "./tipos";

/**
 * DADOS FICTÍCIOS — apenas para demonstrar navegação e o formato da ficha
 * durante o desenvolvimento do scaffold. Nunca tratar como dado real.
 * No produto final, cada valor vem do TSE/TCU/Câmara/Senado (ver
 * docs/fontes-de-dados.md) com fonte + data + link reais.
 */
export const CANDIDATOS_EXEMPLO: Candidato[] = [
  {
    id: "ana-beatriz-mendes",
    cargo: "governador",
    uf: "MG",
    nomeUrna: "Ana Beatriz Mendes",
    nomeCompleto: "Ana Beatriz Mendes Carvalho",
    numero: "15",
    partido: "Partido Exemplo A",
    coligacao: "Coligação Exemplo MG",
    escolaridade: {
      valor: "Ensino superior completo",
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    situacao: {
      valor: "Deferido",
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    bensTotal: {
      valor: 1850000,
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    gastosTotal: {
      valor: 420000,
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    propostaGoverno: {
      valor:
        "Plano de governo com foco em saúde e educação (texto de exemplo).",
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    caminhoPolitico: [
      { ano: "2022", cargo: "Deputada Estadual", resultado: "Eleita" },
      { ano: "2018", cargo: "Deputada Estadual", resultado: "Não eleita" },
    ],
  },
  {
    id: "carlos-eduardo-lima",
    cargo: "governador",
    uf: "MG",
    nomeUrna: "Carlos Eduardo Lima",
    nomeCompleto: "Carlos Eduardo Lima Souza",
    numero: "22",
    partido: "Partido Exemplo B",
    escolaridade: {
      valor: "Ensino médio completo",
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    situacao: {
      valor: "Deferido",
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    bensTotal: {
      valor: 620000,
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    gastosTotal: {
      valor: 180000,
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    propostaGoverno: {
      valor:
        "Plano de governo com foco em infraestrutura (texto de exemplo).",
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    caminhoPolitico: [
      { ano: "2020", cargo: "Prefeito", resultado: "Eleito" },
    ],
  },
  {
    id: "mariana-costa-ribeiro",
    cargo: "presidente",
    uf: "BR",
    nomeUrna: "Mariana Costa Ribeiro",
    nomeCompleto: "Mariana Costa Ribeiro",
    numero: "13",
    partido: "Partido Exemplo C",
    coligacao: "Coligação Exemplo Nacional",
    escolaridade: {
      valor: "Pós-graduação",
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    situacao: {
      valor: "Deferido",
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    bensTotal: {
      valor: 3200000,
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    gastosTotal: {
      valor: 1500000,
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    propostaGoverno: {
      valor:
        "Plano de governo nacional com foco em economia (texto de exemplo).",
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    caminhoPolitico: [
      { ano: "2022", cargo: "Senadora", resultado: "Eleita" },
      { ano: "2014", cargo: "Deputada Federal", resultado: "Eleita" },
    ],
  },
  {
    id: "roberto-alves-santos",
    cargo: "presidente",
    uf: "BR",
    nomeUrna: "Roberto Alves Santos",
    nomeCompleto: "Roberto Alves Santos",
    numero: "45",
    partido: "Partido Exemplo D",
    escolaridade: {
      valor: "Ensino superior completo",
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    situacao: {
      valor: "Deferido",
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    bensTotal: {
      valor: 5100000,
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    gastosTotal: {
      valor: 2100000,
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    propostaGoverno: {
      valor:
        "Plano de governo nacional com foco em segurança (texto de exemplo).",
      fonte: "Exemplo (protótipo)",
      data: "2026-08-01",
    },
    caminhoPolitico: [
      { ano: "2018", cargo: "Governador", resultado: "Eleito" },
    ],
  },
];

export function candidatosPorEstadoECargo(uf: string, cargo: string) {
  return CANDIDATOS_EXEMPLO.filter(
    (c) => c.uf === uf.toUpperCase() && c.cargo === cargo,
  );
}

export function candidatosPresidente() {
  return CANDIDATOS_EXEMPLO.filter((c) => c.cargo === "presidente");
}

export function candidatoPorId(id: string) {
  return CANDIDATOS_EXEMPLO.find((c) => c.id === id);
}
