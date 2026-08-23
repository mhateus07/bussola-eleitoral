# Documento de Conceito — Plataforma do Eleitor Informado

**Projeto:** Impulsio Digital · Produto de cívico-tech para as Eleições 2026
**Status:** Conceito (v2 — informativo-primeiro) · **Data:** 22/08/2026

---

## 1. O problema

A forma como o eleitor brasileiro conhece candidatos ainda é analógica e centrada no candidato: santinho, faixa, jingle, carro de som, panfleto. Tudo isso é *empurrado* — parte do que o candidato quer vender, não do que o eleitor precisa saber. O resultado é um eleitorado que decide com pouca informação comparável, muitas vezes só pelo nome mais repetido.

Ao mesmo tempo, existe um volume enorme de informação pública e oficial sobre cada candidatura — proposta de governo, bens declarados, gastos de campanha, escolaridade, situação da candidatura, processos, contas julgadas irregulares — que hoje fica espalhado, em linguagem técnica e em portais diferentes. Praticamente ninguém consulta. O espaço vazio é claro: **não existe, no Brasil, uma ferramenta digital, neutra, bonita e num lugar só que reúna tudo sobre cada candidato e ajude o eleitor a decidir com base em fato, não em propaganda.**

## 2. A solução — começando pelo informativo

A estratégia é entrar pelo **informativo** e evoluir para o **personalizado**. A primeira versão é uma plataforma de consulta com navegação intuitiva por mapa; o quiz de compatibilidade (o "match" eleitor↔candidato) entra depois, por cima dessa base de dados já construída.

**A experiência da v1, do jeito que o eleitor vive:** ele entra (web ou app) e vê o mapa do Brasil. Clica no seu estado — por exemplo, Minas Gerais — e o mapa abre o "leque" de cargos daquele estado. Escolhe o cargo, vê a lista de candidatos e, ao escolher um, chega na **ficha completa**: todo o caminho na política, formação, bens, gastos, situação da candidatura, processos e — o que mais importa — as propostas. Tudo com a fonte oficial ao lado de cada informação.

O diferencial não é ter o dado (o dado é público); é reunir **tudo num só lugar, de forma neutra, com fonte rastreável e uma navegação que qualquer pessoa entende**. E, na sequência, coroar isso com o match personalizado — algo que nenhuma ferramenta atual faz junto.

## 3. Arquitetura de navegação e de cargos

A navegação por mapa exige acertar uma distinção que costuma confundir: quais cargos são eleitos **por estado** e qual é **nacional**.

**Nível estadual (aparecem no "leque" ao clicar no estado):** governador, senador, deputado federal e deputado estadual. Observação importante: senador e deputado federal *parecem* nacionais porque atuam em Brasília, mas são **eleitos dentro de cada estado** — logo, cabem no mapa normalmente.

**Nível nacional (fora do mapa):** presidente é o único cargo realmente nacional. Ele não pertence a nenhum estado e deve ter um acesso à parte — uma aba ou botão "Presidência" no topo, separado do mapa.

Ou seja: um nível nacional (presidente) + um nível estadual com quatro cargos, acessado ao clicar no estado.

## 4. O que existe hoje e como nos diferenciamos

Parte dessa ideia já existe, e é importante saber contra o que se compete. O **Ranking dos Políticos** já mostra processos e classifica políticos como "ficha limpa/suja", inclusive com app. Há também páginas jornalísticas de candidatos e "teste de espectro político" (ex.: O Tempo), plataformas de transparência (ex.: Raio-X 2026) e apps de apuração.

O que diferencia a nossa plataforma: (a) **neutralidade radical** — não damos nota nem adjetivo, mostramos o fato com a fonte e deixamos o eleitor concluir, enquanto o Ranking tem viés editorial; (b) **tudo num só lugar** — perfil, propostas e situação jurídica integrados, não espalhados; (c) **navegação por mapa**, intuitiva e mobile-first; e (d) o **match personalizado** como fase seguinte, que os concorrentes não têm. O posicionamento é "o lugar neutro, completo e fácil para conhecer quem você pode votar".

## 5. Arquitetura de dados — organizada por nível de risco

O maior ativo do produto é o dado oficial; o maior perigo é a camada sensível. Por isso os dados são separados em duas camadas e lançados em sequência.

**Camada verde (oficial, baixo risco — base da v1).** Vem pronta e é segura de exibir: dados de registro (nome, número, partido, coligação), escolaridade, bens declarados, gastos e prestação de contas de campanha, situação da candidatura (deferido/indeferido), caminho na política (histórico de candidaturas e mandatos) e — para o Executivo — a proposta de governo. Fontes: DivulgaCandContas e Portal de Dados Abertos do TSE; para histórico de votação de quem já tem mandato, as APIs da Câmara e do Senado.

**Camada sensível (jurídica, alto risco — entra logo depois, com rigor).** É a parte "está inelegível / é investigado / responde a ação por desvio". Existe fonte oficial para quase tudo: o TSE publica a situação da candidatura e a inelegibilidade e permite consultar processos da Justiça Eleitoral online; e o **TCU entrega ao TSE a lista de gestores públicos com contas julgadas irregulares** — que é exatamente o "desvio de verba por causa do cargo", em fonte oficial e citável.

**Nota sobre propostas:** para o Executivo (presidente e governadores) a proposta de governo é obrigatória e está no DivulgaCandContas. Para o Legislativo (senadores, deputados) **não** há plano obrigatório; as propostas precisam vir de outras fontes públicas e curadoria — trabalho maior, previsto para fase posterior.

## 6. Regras não-negociáveis da camada sensível

Mostrar processos é o campo mais valioso e o mais perigoso. Quatro regras protegem o produto e são inegociáveis:

Primeiro, **fonte e link em cada dado** — o eleitor clica e vê o documento original; nada é afirmado sem origem. Segundo, **status e data sempre visíveis** — processo muda de fase; é obrigatório mostrar se está em andamento, arquivado, condenado ou transitado em julgado, com "atualizado em...", sempre respeitando a **presunção de inocência** (investigado não é culpado). Terceiro, **verificação por CPF/identificador** contra homônimo — jamais casar processo com candidato apenas pelo nome. Quarto, **canal de correção e direito de resposta** — o candidato pode contestar erro. Acima de tudo: **mesmos campos e mesma profundidade para todos**, sem julgamento — deixe o fato falar. Isso protege juridicamente e é o maior diferencial de credibilidade.

## 7. MVP e roadmap por fases

**Fase 1 — Plataforma informativa (MVP).** Mapa + fichas com a camada verde para os cargos do Executivo nacional (presidente e os governadores dos 27 estados), onde há proposta oficial. Produto completo, seguro e já útil.

**Fase 1b — Camada sensível.** Adiciona processos, inelegibilidade e contas irregulares do TCU às fichas, com todas as regras da seção 6. Aqui é essencial validação jurídica prévia.

**Fase 1c — Legislativo.** Inclui senadores e depois deputados (federais e estaduais). Aumenta muito o volume de candidatos e o esforço de curadoria de propostas.

**Fase 2 — Match personalizado (quiz).** Sobre a base já construída, entra o quiz de compatibilidade que revela quais candidatos mais representam o eleitor — o salto de "informativo" para "personalizado".

**Fase 2b — Assistente de IA.** Camada que explica em linguagem natural por que um candidato apareceu, resume propostas e responde perguntas, sempre ancorada em documento oficial e com rotulagem de conteúdo gerado por IA.

## 8. Neutralidade e riscos jurídicos

A plataforma **só funciona se for radicalmente neutra**, por credibilidade e por lei. Pontos a validar com advogado eleitoral antes de lançar: enquadramento como serviço de informação apartidário (não propaganda); regras de IA do TSE (Resolução nº 23.760/2026 — rotulagem obrigatória de conteúdo gerado por IA, proibição de fato inverídico ou descontextualizado, restrições na janela de 72h antes até 24h após a votação); precisão e risco de dano à imagem na camada sensível (fonte rastreável sempre; onde não houver, "não informado", nunca inferência); enquadramento como **pesquisa eleitoral** caso divulgue agregados do tipo "X% dos usuários combinam com o candidato Y" (exigiria registro prévio — no início, manter o resultado individual e privado); e **LGPD**, já que preferência política (no futuro quiz) é dado pessoal sensível, exigindo consentimento e privacidade por design.

> *Este documento organiza os pontos de atenção, mas não substitui parecer jurídico. Antes de qualquer lançamento, validar o modelo com advogado especializado em Direito Eleitoral — sobretudo a camada de processos.*

## 9. Sustentabilidade

Produto com sazonalidade eleitoral forte. Caminhos que não comprometem a neutralidade: licenciamento/embed para veículos de imprensa e portais; parcerias com instituições de educação cívica e transparência; e reaproveitamento entre ciclos (a mesma base serve as municipais de 2028, e a infraestrutura de "informação sobre dado oficial + match" pode virar produto para outros contextos de decisão informada). Evitar financiamento de campanha ou partido — contaminaria a neutralidade, que é o coração do produto.

## 10. Ideias de nome (a validar)

Direções que evocam orientação, clareza e neutralidade: **Bússola Eleitoral**, **Meu Candidato**, **Voto Consciente**, **Prisma**, **Norte**, **Espelho do Voto**. Escolha final depende de disponibilidade de domínio/marca e de teste com o público.

## 11. Próximos passos

Existe um **protótipo clicável** do fluxo mapa → estado → cargo → ficha (com dados fictícios) para sentir a experiência antes de investir em backend. Em paralelo, vale um **mergulho técnico nos dados abertos do TSE** para mapear exatamente os campos disponíveis e como extrair as propostas, e uma **conversa de validação jurídica** sobre a seção 8 — em especial a camada sensível.

---

*Referências: [Portal de Dados Abertos do TSE — Candidatos 2026](https://dadosabertos.tse.jus.br/dataset/candidatos-2026), [DivulgaCandContas/TSE](https://www.tse.jus.br/administracao/painel/divulgacao-de-candidaturas-e-contas-eleitorais), [Consulta a processos da Justiça Eleitoral online](https://www.tre-sp.jus.br/comunicacao/noticias/2024/Julho/consulta-a-processos-da-justica-eleitoral-esta-disponivel-ao-publico-na-internet), [Gestores com contas julgadas irregulares pelo TCU](https://www.tse.jus.br/eleicoes/gestores-com-contas-irregulares/gestores-publicos-com-contas-julgadas-irregulares-pelo-tcu), [Resolução TSE nº 23.760/2026 (internet)](https://www.tse.jus.br/legislacao/compilada/res/2026/resolucao-no-23-760-de-2-de-marco-de-2026), [regras de IA na campanha 2026 — TSE](https://www.tse.jus.br/comunicacao/noticias/2026/Abril/por-dentro-das-eleicoes-conheca-as-regras-sobre-uso-de-ia-na-campanha-eleitoral-de-2026), [Ranking dos Políticos (app)](https://www.gazetadopovo.com.br/vozes/ranking-dos-politicos/ranking-dos-politicos-lanca-app-que-ajuda-cidadao-nas-eleicoes/), [Wahl-O-Mat](https://www.france24.com/en/live-news/20250216-don-t-know-who-to-vote-for-germany-has-an-app-for-that-the-wahl-o-mat).*
