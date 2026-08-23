# Fontes de dados oficiais

Todas as informações da plataforma devem vir de fonte pública oficial, com link para o documento original. Este arquivo é o mapa dessas fontes.

## Camada verde (base da v1 — baixo risco)

**TSE — Portal de Dados Abertos**
Dados estruturados (CSV) de candidatos, bens e prestação de contas, por ano/UF/cargo. É a fonte principal para popular as fichas em lote.
https://dadosabertos.tse.jus.br/dataset/candidatos-2026

**TSE — DivulgaCandContas**
Consulta oficial por candidatura: registro, situação (deferido/indeferido), bens declarados, gastos, e a **proposta de governo** (apenas Executivo: presidente e governadores).
https://www.tse.jus.br/administracao/painel/divulgacao-de-candidaturas-e-contas-eleitorais
Portal público: https://divulgacandcontas.tse.jus.br

**Câmara dos Deputados — Dados Abertos (API)**
Histórico de votações e proposições de quem já exerce mandato de deputado federal.
https://dadosabertos.camara.leg.br

**Senado Federal — Dados Abertos (API)**
Votações e matérias de senadores em exercício.
https://legis.senado.leg.br/dadosabertos/docs/

## Camada sensível (fase 1b — alto risco, exige rigor)

**TSE — Processos da Justiça Eleitoral (consulta pública)**
Processos eleitorais consultáveis online. Sempre exibir status e data.
https://www.tre-sp.jus.br/comunicacao/noticias/2024/Julho/consulta-a-processos-da-justica-eleitoral-esta-disponivel-ao-publico-na-internet

**TCU — Gestores com contas julgadas irregulares**
Lista oficial entregue ao TSE. É a base para o campo "contas irregulares / desvio de verba por causa do cargo".
https://www.tse.jus.br/eleicoes/gestores-com-contas-irregulares/gestores-publicos-com-contas-julgadas-irregulares-pelo-tcu

**Inelegibilidade (Lei Complementar 135/2010 — Ficha Limpa)**
Refletida na situação da candidatura no TSE (registro indeferido). Nunca afirmar "ficha suja"; exibir o fato ("registro indeferido por...") com a decisão e o status recursal.

## Marco legal a observar

**Resolução TSE nº 23.760/2026 (internet / IA)** — rotulagem obrigatória de conteúdo gerado por IA; proibição de fato inverídico/descontextualizado; restrições na janela de 72h antes até 24h após a votação.
https://www.tse.jus.br/legislacao/compilada/res/2026/resolucao-no-23-760-de-2-de-marco-de-2026

**Regras de IA na campanha 2026 (resumo TSE)**
https://www.tse.jus.br/comunicacao/noticias/2026/Abril/por-dentro-das-eleicoes-conheca-as-regras-sobre-uso-de-ia-na-campanha-eleitoral-de-2026

> Nada aqui é parecer jurídico. Antes de lançar a camada sensível, validar com advogado eleitoral (ver seção 8 do conceito).

## Referências de produto (benchmarks)

- Wahl-O-Mat (Alemanha) — VAA público de referência.
- Smartvote (Suíça), iSideWith (EUA/Espanha) — match eleitor↔candidato.
- Ranking dos Políticos (Brasil) — concorrente mais próximo na camada de processos; diferencial nosso é a neutralidade (sem nota) e a integração num só lugar.
