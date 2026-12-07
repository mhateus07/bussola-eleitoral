# CLAUDE.md — Bússola Eleitoral

Contexto para o Claude Code ao trabalhar neste repositório. Leia antes de propor arquitetura ou escrever código.

## O que é

Plataforma web/app **neutra e informativa** para o eleitor brasileiro conhecer candidatos com base em **dado público oficial** (TSE, TCU, Câmara, Senado). Fluxo central: **mapa do Brasil → estado → cargo → ficha do candidato**. Produto da Impulsio Digital para as Eleições 2026.

Documentos de referência (leia se precisar de mais contexto):
- `docs/conceito.md` — estratégia, arquitetura de cargos/dados, roadmap, riscos jurídicos.
- `docs/fontes-de-dados.md` — endpoints e datasets oficiais, marco legal.
- `prototipo/index.html` — protótipo de UX/visual (dados fictícios). Use como referência de fluxo e design, **não** como código de produção.

## Regras de produto que o código DEVE respeitar

Estas não são preferências estéticas — são o núcleo do produto e protegem juridicamente:

1. **Neutralidade radical.** Nada de nota, ranking editorial, adjetivo ou juízo de valor sobre candidato. A UI mostra fato + fonte. Ex.: posições de voto ("a favor"/"contra") usam cores **neutras**, nunca verde=bom/vermelho=ruim.
2. **Fonte rastreável em cada dado.** Todo campo exibido carrega origem + data + link. Se não há fonte oficial, o valor é "não informado" — nunca inferir ou estimar e apresentar como fato.
3. **Presunção de inocência.** Processos sempre com status (em andamento / arquivado / condenado / transitado em julgado) e data. Copy nunca sugere culpa.
4. **Anti-homônimo.** Casar candidato ↔ processo por identificador (CPF/nº de candidatura), nunca só por nome.
5. **Direito de resposta.** Prever fluxo de correção acionável pelo candidato.
6. **Rotulagem de IA.** Qualquer texto gerado por IA (resumos, explicações) deve ser identificado como tal na interface (Resolução TSE 23.760/2026).

## Arquitetura de dados (o essencial)

- **Camada verde (baixo risco, base do MVP):** registro, escolaridade, bens, gastos, situação, histórico de candidaturas, proposta de governo (só Executivo). Vem do Portal de Dados Abertos do TSE (CSV em lote) e do DivulgaCandContas.
- **Camada sensível (alto risco, depois):** processos, inelegibilidade, contas irregulares do TCU. Só entra com as regras acima aplicadas e validação jurídica.
- **Cargos:** presidente é **nacional** (fora do mapa). Governador, senador, deputado federal e deputado estadual são **por estado** (entram no mapa). Proposta de governo é obrigatória só para o Executivo (presidente + governadores).

## Convenções de código (proposta inicial — ajuste com o dono)

- Idioma: **português** em UI, copy, nomes de domínio (candidato, cargo, ficha). Código/identificadores em inglês ok.
- Acessibilidade e **mobile-first** são requisito, não opcional.
- **Tema claro/escuro** desde o início (o protótipo já mostra o padrão de tokens).
- Sem dependências pesadas onde SVG/HTML resolve (o protótipo não usa bibliotecas).
- Dados oficiais são a fonte da verdade; nunca commitar dados fictícios como se fossem reais.

## Stack sugerida (não decidida)

Sugestão pragmática: Next.js + TypeScript + Tailwind no front; pipeline de ingestão (Python/Node) baixando os CSVs do TSE para Postgres/SQLite; camada de API própria servindo as fichas. Discuta alternativas com o dono antes de fixar.

## O que NÃO fazer

- Não introduzir viés: nada de "melhores candidatos", score de reputação, recomendação implícita.
- Não exibir dado sensível (processo) sem status/data/fonte.
- Não publicar agregados do tipo "X% dos usuários preferem Y" sem antes checar regras de pesquisa eleitoral.
- Não tratar preferência política do usuário (fase do quiz) sem consentimento e privacidade por design (LGPD).

## Estado atual

Fase de conceito + protótipo de UX concluídos. Próximo passo típico: mergulho técnico nos dados abertos do TSE (mapear campos reais e como baixar as propostas) e definição de stack/arquitetura para o MVP da camada verde.

## Deploy
<!-- Lido pela rotina /finalizar (regras globais em ~/.claude/CLAUDE.md). Edite à vontade. -->
deploy automático: não
merge automático: sim
branch principal: master
build/teste: (nenhum definido)
comando de deploy: (sem deploy)
verificação: -
contexto: docs/Devlog.md
