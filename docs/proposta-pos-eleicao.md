# Proposta Pós-Eleição: acompanhamento de mandatos (foco em MG)

**Projeto:** Impulsio Digital · Evolução da Bússola Eleitoral
**Status:** Proposta para discussão · **Data:** 20/10/2026

> Os números das eleições abaixo vêm de imprensa e de agências oficiais (Agência Senado, Agência Câmara, CNN, Exame). As páginas do TSE e do TRE-MG bloquearam a leitura automática (403). **Antes de publicar, confirmar tudo no CSV `consulta_cand_2026` do TSE**, pelo campo `DS_SIT_TOT_TURNO`. O pipeline já sabe ler esse campo.

---

## 1. A ideia em uma frase

Sair de **"conheça quem você pode eleger"** e ir para **"acompanhe, dia a dia, o que quem foi eleito está fazendo"**. A mesma régua de antes continua valendo: neutro, com fonte oficial em cada dado e sem nota.

Nome de trabalho: **Bússola do Mandato**. Outras opções: *Mandato Aberto*, *De Olho no Mandato MG*.

## 2. Por que faz sentido

1. **Ninguém acompanha deputado estadual de forma cidadã e contínua.** O único projeto que fez isso, o *Excelências* da Transparência Brasil, fechou em 2017 por falta de verba. Todas as iniciativas que estão ativas olham só para o nível federal: Ranking dos Políticos, Radar do Congresso, Basômetro, Poder Monitor e Poder do Voto.
2. **MG não tem uma ferramenta própria.** As fontes oficiais existem, mas estão espalhadas: a ALMG tem dados abertos, o "Assembleia Fiscaliza" e o Portal de Emendas da Segov. Nenhuma delas mostra o perfil consolidado de cada deputado nem manda alertas.
3. **O ativo da Bússola continua valendo.** O pipeline do TSE já existe, a ficha com fonte por campo também, e o cruzamento por CPF que evita confundir homônimos está pronto. O banco local tem 1.774 candidaturas de MG.
4. **O produto deixa de ser sazonal.** O mandato dura quatro anos e serve de base para 2028 (municipais) e 2030. Isso resolve o principal problema de sustentabilidade apontado no `conceito.md` §9.
5. **Há demanda B2B.** Profissionais de relações governamentais tratam o monitoramento estadual como uma dor do setor (o curso da IRELGOV de 2026 fala disso). As ferramentas pagas brasileiras (Inteligov, Sigalei, JOTA PRO) têm foco federal.

## 3. Escopo: quem acompanhar em MG

| Cargo | Quantidade | Posse | Observação |
|---|---|---|---|
| Governador e vice | 1 + 1 | 06/01/2027 | Cleitinho (Republicanos), eleito no 1º turno com 55,4% |
| Senadores | 3 | 01/02/2027 (os novos) | Eleitos em 2026: Domingos Sávio (PL) e Marília Campos (PT). A 3ª vaga é a de Cleitinho, eleito em 2022 e com mandato até 2031. Como ele vai assumir o governo, **o suplente dele assume a cadeira**. Os suplentes também precisam de ficha. |
| Deputados federais | 53 | 01/02/2027 | O PL tem a maior bancada (21). Nikolas Ferreira foi o mais votado do país (3,1 milhões de votos). |
| Deputados estaduais (ALMG) | 77 | 01/02/2027 | PL 21, PT 15, PSD 9 e outros |
| Presidente | 1 | 05/01/2027 | 2º turno em 25/10, entre Flávio Bolsonaro e Lula. Cargo nacional, fora do mapa. |

São cerca de **135 mandatos** em MG. É um volume pequeno o bastante para fazer curadoria com qualidade. Depois o modelo pode ser replicado em outros estados, começando pelo Sudeste.

## 4. O que o produto entrega (funcionalidades)

As funcionalidades vêm em ordem de valor. Todas seguem as regras do `CLAUDE.md`: fato com fonte, cores neutras e nenhum juízo de valor.

### Núcleo (MVP)
1. **Ficha do mandato.** É a evolução da ficha de candidato atual. Junta o que já existe (bens, histórico, gastos de campanha) com o mandato em si: comissões, cargos, frentes parlamentares e situação (em exercício, licenciado, suplente no cargo).
2. **Linha do tempo diária.** É um feed cronológico de atos oficiais, cada um com data, fonte e link:
   - votou em X;
   - apresentou o PL Y;
   - discursou;
   - gastou R$ Z da cota;
   - indicou uma emenda para o município W;
   - publicou um decreto (no caso do governador).
   É o "tudo que é feito dia após dia".
3. **Seguir e receber alertas.** O eleitor segue um ou mais eleitos e recebe um resumo diário ou semanal por e-mail, push ou WhatsApp. Segundo os concorrentes, é a funcionalidade que mais segura o usuário. O núcleo do TheyWorkForYou (Reino Unido) é exatamente isso.
4. **Meu representante.** O eleitor informa o município e vê os deputados que receberam mais votos ali. O dado vem da votação por município do TSE. Também vê quanto de emenda cada parlamentar mandou para a cidade. Isso conecta o mandato ao dia a dia do eleitor sem dar opinião.
5. **Rastro do dinheiro.** Reúne:
   - cota parlamentar (CEAP na Câmara, CEAPS no Senado);
   - verba indenizatória da ALMG;
   - emendas parlamentares, inclusive as emendas Pix, mostradas pelo município que recebeu.
   O valor é mostrado sempre como fato. **Nunca** aparece como "gasto suspeito".

### Diferenciais (fase 2)
6. **Plano de governo × atos oficiais**, só para o governador. O PDF do plano de governo já está no pipeline. Cada compromisso do plano é ligado a atos oficiais: decretos, projetos de lei enviados e execução orçamentária. A UI **não dá nota nem diz "cumpriu" ou "não cumpriu"**. Ela mostra "atos oficiais relacionados a este item", cada um com fonte, e o eleitor tira a conclusão. Hoje não existe ferramenta neutra que faça isso. Há demanda: o PL 540/2026 propõe um índice oficial de promessas, e ferramentas partidárias tentam fazer o mesmo com viés.
7. **Comparação lado a lado sem ordenação.** Presença, gastos e alinhamento com a orientação do governo, apresentados como métrica e não como ranking. A ordem padrão é alfabética.
8. **Resumo em linguagem simples.** Um texto curto explica o que é cada projeto ou votação. É gerado por IA, **sempre rotulado como tal** e com link para o texto oficial.
9. **Pergunta pública ao eleito**, no modelo do Abgeordnetenwatch (Alemanha), que cobre 18 parlamentos, inclusive os estaduais. O eleitor faz uma pergunta moderada e o gabinete responde publicamente. Isso também resolve a regra 5, o direito de resposta: o próprio eleito ganha um canal oficial dentro da plataforma.

### Depois (fase 3)
10. **Camada sensível:** contas julgadas irregulares pelo TCU e processos. Entra só com as regras do `CLAUDE.md` aplicadas e com parecer jurídico.
11. **Expansão:** outros estados do Sudeste e, depois, prefeitos e vereadores para 2028.

## 5. Fontes de dados (testadas em 20/10/2026)

| Fonte | O que dá | Acesso | Atualização | Atenção |
|---|---|---|---|---|
| **Câmara**: `dadosabertos.camara.leg.br/api/v2` | Deputados (**com CPF**), votações nominais, votos, orientações de bancada, proposições, tramitação, discursos, eventos e presença, frentes, CEAP | REST/JSON, sem chave. Arquivos em lote CSV/JSON | Diária (de madrugada) | Não há webhook. A chave do voto é `deputado_`. O ID do deputado é o mesmo entre mandatos. Os IDs da legislatura 58 só aparecem perto da posse. |
| **Senado**: `legis.senado.leg.br/dadosabertos` | Senadores, mandatos, comissões, votações (`/votacao`), processos (`/processo`), discursos | REST, sufixo `.json`, sem chave | Diária | **42 rotas estão obsoletas** (`/materia/*`, `/senador/{c}/votacoes`…). Usar só as novas. Não expõe CPF. |
| **Senado CEAPS**: `adm.senado.gov.br/adm-dadosabertos/api/v1/senadores/despesas_ceaps/{ano}` | Gastos de cota | JSON/CSV | Diária | O CSV vem em Latin-1, com cabeçalho extra |
| **ALMG**: `dadosabertos.almg.gov.br/api/v2` | Deputados em exercício, situação, proposições (7.792 em 2026), tramitação, comissões, pronunciamentos, legislação mineira | REST (`?formato=json`), sem chave | Variável | **Limite de 2 requisições simultâneas e 1 s entre elas**, ou a API bloqueia. **Não tem votação nominal nem presença em API**: esses dados estão no Diário do Legislativo, em texto. A verba indenizatória deu 403 na API e está no portal web. Não expõe CPF. |
| **Governo MG**: `dados.mg.gov.br` (CKAN) | Despesa, empenho, pessoal, diárias, contratos, convênios, orçamento (SISOR 2026) | API CKAN (exige User-Agent de navegador) | Mensal na maioria | O antigo `/api` do Portal da Transparência MG foi desativado |
| **Diário Oficial de MG**: `jornalminasgerais.mg.gov.br` | Decretos e atos do governador | Só PDF assinado, sem API | Diária | Precisa de scraping e extração de texto. Para decretos, a base "Legislação mineira" da ALMG é mais fácil de consumir. |
| **Portal da Transparência (CGU)**: `api.portaldatransparencia.gov.br` | **Emendas parlamentares** (autor, tipo, localidade, empenhado, liquidado, pago) | REST, **chave gratuita via gov.br** | Diária ou mensal | O nome do autor não é padronizado e precisa ser casado com os IDs da Câmara e do Senado. Há limite de requisições por minuto. |
| **Transferegov**: `api.transferegov.gestao.gov.br/transferenciasespeciais` | **Emendas Pix** → município beneficiário (CNPJ) | PostgREST, sem chave | Contínua | — |
| **DOU**: INLABS (`inlabs.in.gov.br`) | Atos federais em XML | Cadastro gratuito | Diária | Só necessário se houver eleitos de MG no Executivo federal |
| **TSE**: `dadosabertos.tse.jus.br` | Eleitos (`DS_SIT_TOT_TURNO`), votação por município e zona, prestação de contas final | CSV (o pipeline já consome) | Durante o período eleitoral | A prestação de contas final sai cerca de 30 dias após o pleito |
| **TCU**: `certidoes.apps.tcu.gov.br/api/publico/...` | Contas irregulares, inabilitados, inidôneos (traz **nº do processo e data do trânsito em julgado**) | POST/JSON por CPF, sem chave | — | Camada sensível. Pode ficar fora do ar entre 20h e 21h. |

**Como casar os IDs, pela regra anti-homônimo:**
- Câmara ↔ TSE: por **CPF**, de forma direta e segura.
- Senado e ALMG não expõem CPF. O casamento será por nome + UF + partido + data de nascimento, com **validação manual** dos cerca de 80 casos de MG. Com esse volume, é viável fazer à mão uma vez e guardar o resultado numa tabela de vínculos.

**Maior lacuna técnica:** votação nominal e presença na ALMG. É preciso pesquisar se os documentos do Diário do Legislativo permitem extração confiável. Se não permitirem, a ficha estadual mostra "não informado" para esses campos, e isso deve ser dito com transparência. Fazer essa extração seria, ao mesmo tempo, o maior diferencial e o maior fosso competitivo.

## 6. Arquitetura proposta (sobre o que já existe)

```
pipeline/ (Node, já existe)
├── ingest/tse        ← já existe. Adicionar: eleitos 2026 (DS_SIT_TOT_TURNO) e votação por município
├── ingest/camara     ← novo: diário, arquivos em lote + diff contra o dia anterior
├── ingest/senado     ← novo: diário, só rotas não obsoletas
├── ingest/almg       ← novo: diário, respeitando 1 req/s
├── ingest/emendas    ← novo: CGU + Transferegov
├── ingest/mg-gov     ← novo: decretos via legislação mineira (ALMG) + dados.mg (mensal)
└── notify/           ← novo: monta o resumo diário e envia (e-mail primeiro, WhatsApp depois)
```

Modelo de dados mínimo:
- `mandatos`: id interno, cargo, UF, período, situação, `cpf`, `id_camara`, `cod_senado`, `id_almg`, `sq_candidato_tse`. É a tabela de vínculos.
- `eventos`: o feed. Campos: `mandato_id`, `tipo` (voto, proposição, discurso, despesa, emenda, ato), `data`, `titulo`, `payload` (JSON), `fonte_nome`, `fonte_url`, `coletado_em`. Atende diretamente à regra 2, porque cada evento carrega sua fonte.
- `seguidores`: e-mail ou telefone e preferências de alerta. Fica separado e é tratado pela LGPD: nenhum dado de opinião política, só *quem segue quem*. Mesmo isso pode ser considerado dado sensível; ver §8.

Mudanças de infraestrutura que já estavam previstas: SQLite → **Postgres** na VPS e `cron` diário. A frequência pode ser menor que a do período eleitoral, porque as fontes legislativas atualizam uma vez por dia, de madrugada.

## 7. Modelo de sustentabilidade

Os concorrentes deixam uma lição: **apps cívicos gratuitos sem receita morrem**. Foi o que aconteceu com Monitora Brasil, Sr. Cidadão, Atlas Político e Excelências. O modelo que se sustenta lá fora é o **open core**. A Plural mantém o Open States aberto e vende o SaaS por cima.

| Camada | Público | Receita |
|---|---|---|
| **Cidadão (grátis)** | Eleitor de MG | Nenhuma direta. Gera audiência, SEO e credibilidade. |
| **Pro / RelGov MG** | Associações setoriais (FIEMG, Fecomércio, sindicatos), escritórios de advocacia, consultorias, prefeituras | Assinatura: alertas por tema e palavra-chave, tramitação na ALMG, relatórios, exportação. Isso vende eficiência, não opinião, então é compatível com a neutralidade. |
| **Licenciamento e embed** | Imprensa mineira (O Tempo, Estado de Minas, Itatiaia, Tribuna de Minas, rádios do interior) | Widget "acompanhe seu deputado" e API de dados |
| **Parcerias e editais** | Fundações de transparência, universidades (UFMG, UFJF) | Projetos e bolsas |

**Evitar:** financiamento de partido, mandato ou gabinete. Vender o "Pro" para gabinetes é uma zona cinzenta. Se for feito, as mesmas condições devem valer para todos os partidos, e isso deve ser público.

## 8. Riscos e cuidados jurídicos

1. **A norma de IA citada no `CLAUDE.md` pode estar errada.** Segundo a pesquisa, a Res. TSE 23.760/2026 é o *calendário eleitoral*. As regras de IA (rotulagem, janela de 72h e **proibição de IA recomendar candidatos**) estariam na **Res. 23.755/2026**, que altera a 23.610/2019. Vale conferir e corrigir. Depois da eleição, essas regras deixam de valer, mas recomenda-se manter a rotulagem de IA por boa-fé e por segurança jurídica.
2. **Direito de resposta fora do período eleitoral:** vale a Lei 13.188/2015. O pedido é feito em até 60 dias e a resposta deve sair em 7. A pergunta pública (item 9) e um canal de correção com log de alterações cobrem isso.
3. **Difamação:** imputar culpa sem trânsito em julgado gera dano moral (há o precedente do STJ no caso Dallagnol). A camada sensível continua bloqueada até haver parecer jurídico.
4. **LGPD:**
   - Dados do mandato são de interesse público (LAI e LGPD art. 7º §§3º-4º).
   - **Candidatos não eleitos perdem esse interesse com o tempo.** Falta definir uma política de retenção para os cerca de 1.600 não eleitos de MG que estão no banco. Uma opção é manter só o resultado e retirar bens e outros detalhes.
   - "Quem segue qual político" pode revelar preferência política, que é dado sensível. Exige consentimento explícito, minimização de dados e nada de agregados públicos.
5. **2028:** se o produto passar a cobrir municipais, voltam as regras eleitorais. Agregados de preferência podem caracterizar pesquisa eleitoral, que exige registro.
6. **Dependência de fontes:** não há webhooks, a ALMG tem limite de ritmo e o Senado tem rotas obsoletas. É preciso monitorar as falhas dos ingestores e mostrar "atualizado em…" honesto.

## 9. Cronograma sugerido

| Período | Marco do mundo real | Entrega |
|---|---|---|
| **Out–Nov/2026** | 2º turno (25/10) | Validar o modelo com 5 a 10 eleitores e 2 ou 3 potenciais clientes B2B. Ingerir os eleitos 2026 + votação por município. Montar a tabela de vínculos (Câmara por CPF; Senado e ALMG manualmente). Ingestor da Câmara para os reeleitos, que já têm histórico. |
| **Dez/2026** | Diplomação (até 18/12) | Ingestores do Senado, da ALMG e de emendas. Migração para Postgres. Fichas "eleito – aguardando posse". |
| **Jan/2027** | Posse do presidente (5/1) e do governador (6/1) | Linha do tempo do governador (decretos via legislação mineira). Seguir + alerta por e-mail. **Lançamento público beta.** |
| **Fev/2027** | Posse do Legislativo (1/2) | Linha do tempo completa dos 53 + 77 + 3. "Meu representante" por município. |
| **Mar–Jun/2027** | Primeiros meses de mandato | Plano de governo × atos. Resumos com IA rotulados. Piloto do Pro/RelGov. Pesquisa sobre a extração de votos nominais da ALMG. |
| **2º sem/2027** | — | Pergunta pública ao eleito. Expansão para SP, RJ e ES. Avaliar 2028. |

## 10. Como o Claude pode ajudar daqui para frente

- **Código:** escrever os ingestores (Câmara, Senado, ALMG, emendas), o modelo `mandatos`/`eventos`, a linha do tempo e os alertas no app Next.js existente.
- **Dados:** montar e validar a tabela de vínculos TSE ↔ Câmara ↔ Senado ↔ ALMG, e investigar a extração de votos e presença do Diário do Legislativo da ALMG.
- **Pesquisa:** aprofundar qualquer item, como preços de concorrentes B2B ou leitura das resoluções do TSE.
- **Produto e marca:** protótipo da linha do tempo, nome, materiais de validação com usuários e potenciais clientes.

---

*Principais fontes:* Agência Senado (eleitos MG 04/10/2026), Agência Câmara (bancada MG), CNN Brasil (77 estaduais eleitos), Exame (governador MG), TSE (2º turno presidencial), documentação das APIs da Câmara, do Senado, da ALMG, da CGU, do Transferegov e do TCU, Transparência Brasil (Excelências), mySociety, Abgeordnetenwatch, Plural/Open States, IRELGOV (curso de monitoramento subnacional 2026).
