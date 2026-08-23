# Bússola Eleitoral

Plataforma digital, **neutra e informativa**, para o eleitor conhecer os candidatos com base em dado oficial — não em propaganda. O eleitor navega por um mapa do Brasil, escolhe o cargo e abre a **ficha completa** de cada candidato: caminho na política, formação, bens, gastos, votações, situação da candidatura e propostas — sempre com a fonte oficial ao lado de cada informação.

> Produto de cívico-tech da **Impulsio Digital** para as Eleições 2026. Nome ainda a validar (ver `docs/conceito.md`, seção 10).

## O que já existe neste kit

```
bussola-eleitoral/
├── README.md              ← você está aqui
├── CLAUDE.md              ← contexto para o Claude Code (leia primeiro ao rodar `claude`)
├── docs/
│   ├── conceito.md        ← documento de conceito completo (estratégia, roadmap, riscos)
│   └── fontes-de-dados.md ← todas as fontes oficiais (TSE, TCU, Câmara, Senado) + marco legal
└── prototipo/
    └── index.html         ← protótipo clicável navegável (dados fictícios)
```

## Rodar o protótipo

O protótipo é um único arquivo HTML, sem dependências. Basta abrir no navegador:

```bash
# opção 1: abrir direto
open prototipo/index.html        # macOS
xdg-open prototipo/index.html    # Linux

# opção 2: servir localmente (recomendado)
cd prototipo && python3 -m http.server 8000
# depois acesse http://localhost:8000
```

Ele demonstra o fluxo **mapa → estado → cargo → ficha**. Só Minas Gerais e a Presidência têm candidatos de exemplo (todos fictícios). Serve como referência visual/UX para construir o produto real.

## Princípios inegociáveis

1. **Neutralidade radical.** Nunca dar nota, adjetivo ou juízo de valor sobre candidato. Mostrar o fato + a fonte; o eleitor conclui.
2. **Fonte oficial em tudo.** Cada dado exibido tem origem rastreável e link. Sem fonte → "não informado", nunca inferência.
3. **Presunção de inocência.** Processo tem status e data visíveis; investigado ≠ condenado.
4. **Verificação por identificador (CPF).** Nunca casar processo com candidato só pelo nome (homônimos).
5. **Direito de resposta.** Candidato pode contestar erro.

Detalhes em `docs/conceito.md` (seções 6 e 8).

## Roadmap (resumo)

- **Fase 1 — MVP informativo:** mapa + fichas (camada verde) do Executivo nacional (presidente + 27 governadores).
- **Fase 1b:** camada sensível (processos, inelegibilidade, contas TCU) — exige validação jurídica.
- **Fase 1c:** senadores e deputados.
- **Fase 2:** match personalizado (quiz eleitor↔candidato).
- **Fase 2b:** assistente de IA (explica matches, resume propostas).

## Stack sugerida (a decidir)

Nada fechado ainda. Uma sugestão pragmática para começar: **Next.js + TypeScript + Tailwind** no front, com um **pipeline de ingestão** (Python ou Node) que baixa os CSVs do Portal de Dados Abertos do TSE e popula um banco (Postgres/SQLite). Ver `CLAUDE.md` para o contexto que o Claude Code deve considerar ao propor a arquitetura.

## Aviso legal

Este material não é parecer jurídico. A camada de processos e o uso de IA têm regras eleitorais específicas (Resolução TSE 23.760/2026, LGPD). Validar com advogado eleitoral antes de qualquer lançamento.
