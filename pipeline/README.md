# Pipeline de ingestão — Bússola Eleitoral

Baixa os dados abertos do TSE (Portal de Dados Abertos) e popula um banco
SQLite local com a **camada verde** de Fase 1 + 1c: Presidente, Governador,
Senador, Deputado Federal e Deputado Estadual/Distrital, nos 27 estados +
DF (ver `docs/conceito.md` §7). Faltam só processos/TCU (Fase 1b, exige
validação jurídica antes).

## Rodar

```bash
cd pipeline
npm install
npm run ingest                                    # tudo (~19.800 candidaturas)
npm run ingest -- --uf=MG --uf=BR                 # só um recorte de UF
npm run ingest -- --uf=SP --cargo=senador         # UF + cargo, bom pra testar rápido
```

Gera `pipeline/data/bussola.db` (SQLite, gitignored) e re-hospeda os PDFs de
proposta de governo em `pipeline/data/extraido/proposta_governo/` (também
gitignorado — são ~200MB+ de dados baixados, nunca commitar).

## O que é ingerido e de onde

| Campo na ficha | Dataset TSE | Observação |
|---|---|---|
| Registro (nome, número, partido, coligação) | `consulta_cand` | |
| Escolaridade | `consulta_cand` (`DS_GRAU_INSTRUCAO`) | |
| Situação da candidatura | `consulta_cand` (`DS_SITUACAO_CANDIDATURA`) | Fica `null` até o TSE decidir o deferimento — não inventar "deferido" |
| Bens declarados (total) | `bem_candidato` | Soma de `VR_BEM_CANDIDATO` por candidato |
| Receitas/despesas de campanha (total) | `prestacao_de_contas_eleitorais_candidatos` | Despesa só tem `SQ_PRESTADOR_CONTAS`; o vínculo com o candidato vem de `receitas_candidatos` (ver `src/ingest/financas.ts`) |
| Proposta de governo | `proposta_governo_{UF}.zip` | PDF por candidato, **só Executivo** (não é obrigatório pro Legislativo — a ficha esconde a seção pra Senador/Deputados, não mostra "não informado") — não extraímos texto, guardamos o PDF oficial |
| Caminho na política | `consulta_cand_{2022,2020,2018}` | Cruzado por CPF contra ciclos anteriores (2 gerais + 1 municipal); resultado vem de `DS_SIT_TOT_TURNO` — ver `src/ingest/historico.ts` |

Todo campo "placeholder" do TSE (`#NE`, `#NULO`, `-1`, `-3`, `-4`) é
normalizado para `null` (`src/lib/csv.ts`) — a UI mostra "não informado",
nunca um valor inferido.

## Coisas específicas do TSE que valem lembrar

- **`cdn.tse.jus.br` bloqueia `curl`/`wget`** (bot-protection da Akamai por
  fingerprint de TLS), mas responde ao `fetch` nativo do Node. O pipeline
  *precisa* rodar em Node — não portar o download pra um script de shell
  puro sem testar de novo.
- CSVs em **ISO-8859-1**, delimitador `;`, tudo entre aspas, decimal com
  vírgula (`"29000,00"`).
- `DS_CARGO` vem como texto (`"PRESIDENTE"`, `"GOVERNADOR"`) — o TSE não
  documenta os códigos numéricos (`CD_CARGO`) de forma estável, então
  filtramos por string.
- `NR_CPF_CANDIDATO` vem **sem máscara** no CSV (é dado público do TSE,
  usado aqui só como chave interna anti-homônimo — ver CLAUDE.md regra 4).
  Nunca expor cru numa resposta de API pública nem na UI.
- **DF não tem "Deputado Estadual"**, tem `"DEPUTADO DISTRITAL"` (Distrito
  Federal não tem municípios, então o mandato equivalente tem outro nome).
  Mapeado pro mesmo slug `deputado-estadual` em `src/ingest/candidatos.ts`
  — confirmado batendo 429/429 com o total oficial do DivulgaCandContas.
- **Link por candidato no DivulgaCandContas** (não documentado, achado
  navegando o site manualmente): `#/candidato/{REGIAO}/{UF}/20322002026/
  {SQ_CANDIDATO}/2026/{UF}`, onde REGIAO é a macro-região IBGE do estado
  (ou `BRASIL` pra presidente) e `20322002026` é o código fixo da eleição
  geral 2026 (confirmado em Governador de 3 regiões + Presidente). O app
  monta esse link em `app/src/lib/divulgacandcontas.ts` — se o TSE trocar
  essa rota num redesign do site, é o primeiro lugar pra olhar.

## Banco

SQLite local (`pipeline/data/bussola.db`) via `drizzle-orm/sqlite-proxy` +
`node:sqlite` (módulo nativo do Node 22+, sem compilação). Não usamos
`better-sqlite3` porque exige Visual Studio Build Tools pra compilar em
Windows, e esta máquina não tem — dá pra reconsiderar se o pipeline rodar
em CI/Linux, mas `node:sqlite` já resolve sem essa dependência extra.

Schema em `src/db/schema.ts`; `criarSchema()` em `src/db/client.ts` cria a
tabela na primeira execução (não usamos migrations formais ainda — uma
tabela só, ainda não vale a complexidade).

Pra produção, a ideia é trocar SQLite por Postgres (a VPS Contabo do dono
do projeto já está disponível pra isso) — o Drizzle facilita a troca de
driver sem reescrever o schema/queries na maior parte.

## Reingestão periódica

O TSE atualiza os datasets **4x/dia** durante o período eleitoral — rodar
`npm run ingest` de novo é seguro a qualquer momento: candidatos usam
upsert por `sq_candidato` e o histórico é substituído por CPF a cada run
(nunca duplica, nunca deixa lixo de execuções antigas).

Ainda não há agendamento automático rodando — hoje é `npm run ingest`
manual. Quando o app for pra VPS, agendar via `cron` (ajustar os caminhos):

```cron
# 4x/dia, alinhado com a frequência de atualização do TSE
0 */6 * * * cd /caminho/para/bussola-eleitoral/pipeline && npm run ingest >> /var/log/bussola-ingest.log 2>&1
```

Vale rodar com `--uf=` restrito nos primeiros testes de cron (mais rápido
pra confirmar que o agendamento dispara certo) antes de deixar o escopo
completo (Fase 1) automático.

## Pós-eleição: mandatos e linha do tempo

Proposta completa em `docs/proposta-pos-eleicao.md`. Fluxo:

```bash
npm run ingest -- --uf=MG --atualizar   # rebaixa o consulta_cand 2026 (cache não expira sozinho) e grava o resultado
npm run mandatos -- --uf=MG             # eleitos → tabela mandatos + eventos da Câmara do ano corrente
npm run mandatos -- --uf=MG --ano=2025  # outro ano de atividade
```

- `candidatos.resultado` = `DS_SIT_TOT_TURNO` do maior turno ("ELEITO POR
  QP", "ELEITO POR MÉDIA", "SUPLENTE"...). Presidente fica `null` até o
  2º turno ser totalizado. Vice-governador e suplentes de senador ainda não
  são ingeridos.
- `mandatos` é a tabela de vínculos: `id` = SQ_CANDIDATO, + `id_camara`,
  `cod_senado`, `id_almg`. **Câmara casa por CPF** via CEAP (que traz `cpf`
  + `ideCadastro`; o `deputados.csv` em lote vem com CPF vazio e a API v2
  dá 504 com frequência). Estreantes só ganham id na posse (01/02/2027) —
  rodar de novo depois. Senado e ALMG não expõem CPF: vínculo manual, nunca
  só por nome.
- `eventos` é a linha do tempo (voto, proposição, despesa), cada um com
  `fonte_nome` + `fonte_url`. `id` determinístico por fonte → rodar de novo
  é upsert, nunca duplica.

Coisas da Câmara que valem lembrar:

- CSVs em **UTF-8 com BOM** (TSE é Latin-1) e com **quebra de linha dentro
  de campo** (ementas) — o `lerCsvTse` junta linhas enquanto houver aspa
  aberta. Parser linha-a-linha corta registros silenciosamente.
- O servidor de arquivos **corta downloads no meio sem erro** (proposicoes-2026.csv
  veio com 25–33 de 40MB). `baixarZip` confere o `Content-Length`, tenta 5x e,
  se não conseguir, mantém a última cópia completa.
- CEAP não tem chave única por linha (rateio entre subcotas, linhas de
  ajuste com valor 0, telefonia sem documento) — ver `eventosDespesas`.
- Votação simbólica não tem voto individual: ausência de voto nominal **não**
  é ausência do deputado. A proposição votada vem de `votacoesProposicoes`
  (o campo da própria votação é "0" na maioria das de plenário).

## Próximos passos (fora do escopo desta ingestão)

- Camada sensível (processos, TCU) — Fase 1b, exige validação jurídica
  antes (ver CLAUDE.md).
- Trocar SQLite por Postgres quando for pra VPS (ver seção "Banco" acima).
