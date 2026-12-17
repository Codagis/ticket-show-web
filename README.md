# Ticket Show · Front-end

Monorepo dos apps web da Ticket Show (RNF-06): **pnpm workspaces + Turborepo**, TypeScript estrito, Vitest e
Playwright. A API é o repositório `ticket-show-ms` (contrato em `GET /v1/openapi.json`).

## Estrutura

| Pasta | O que é | Stack | Porta |
|---|---|---|---|
| `apps/cliente` | Site público e compra (RNF-07) | Next.js (SSR) | 3000 |
| `apps/organizador` | Painel do organizador (RNF-08) | Vite + React Router | 3001 |
| `apps/admin` | Painel da plataforma (RNF-09) | Vite + React Router | 3002 |
| `apps/checkin` | Portaria, PWA offline (RNF-10) | Vite | 3003 |
| `packages/ui` | Componentes React + Tailwind (RNF-11) | | |
| `packages/mapa-lugares` | Mapa de lugares (RNF-12) | | |
| `packages/api` | Cliente tipado da API (RNF-13) | | |
| `packages/auth` | Login OIDC com o Keycloak (RNF-14) | | |
| `packages/utils` | Dinheiro, datas, documentos em pt-BR (RNF-15) | | |
| `packages/config` | ESLint, tsconfig e tokens do Tailwind (do protótipo) | | |
| `e2e` | Testes ponta a ponta (Playwright) | | |

Pacotes internos se chamam `@ticketshow/<nome>` e entram como `workspace:*`. O CSS de entrada de cada app importa
`@ticketshow/ui/styles.css` (as variáveis dos tokens); o CSS de cada componente vem junto quando ele é importado. Os apps e pacotes ainda são
esqueletos: o conteúdo chega no card de cada um.

## Estrutura de um componente (regra do projeto)

Todo componente, em `packages/*` e em `apps/*`, é uma **pasta com o nome do componente** dentro de `src/componentes/`,
com exatamente 3 arquivos:

```
src/componentes/Modal/
├── index.tsx      só o HTML (JSX): importa ./container e ./style.css; nenhum useState/useEffect/useRef aqui
├── container.ts   todos os states, funções e lógica, num hook useModal() que o index.tsx chama
└── style.css      todo o CSS do componente, classes com prefixo ts- (ex.: .ts-modal__titulo) e as variáveis dos tokens
```

- Sem classes utilitárias do Tailwind no JSX: o visual fica no `style.css`, usando os tokens (`var(--color-accent)`,
  `var(--radius-card)`…) definidos em `packages/config/tailwind.css`.
- Componente com state, ref ou efeito leva `'use client';` no topo do `index.tsx` e do `container.ts` (exigência do
  Next.js no app `cliente`).
- `pnpm estrutura` confere a regra em todo o monorepo (roda no CI).

## Como rodar

Requisitos: Node 22+ e pnpm (`npm install -g pnpm`, versão fixada em `packageManager`).

```bash
pnpm install
pnpm dev                    # os quatro apps (3000–3003)
pnpm --filter @ticketshow/organizador dev   # um app só
```

A API e a infraestrutura (Keycloak, Mailpit, simulador de pagamento) sobem pelo `docker compose up -d` do
`ticket-show-ms`; a API fica em `http://localhost:8081`.

## Comandos

| Comando | O que faz |
|---|---|
| `pnpm build` / `lint` / `typecheck` / `test` | Roda a tarefa em todos os pacotes, com cache do Turbo |
| `pnpm turbo run build --filter="...[origin/main]"` | Só o que mudou desde a `main` (e quem depende disso) |
| `pnpm e2e` | Playwright contra os apps rodando (`pnpm dev`); na primeira vez: `pnpm --filter @ticketshow/e2e exec playwright install chromium` |
| `pnpm deps:check` / `deps:fix` | Confere/corrige versões alinhadas e exatas (syncpack) |
| `pnpm estrutura` | Confere a estrutura dos componentes (pasta com `index.tsx`, `container.ts`, `style.css`) |
| `pnpm storybook` / `pnpm build-storybook` | Storybook do design system (`packages/ui`) em http://localhost:6006 |

## CI

`.github/workflows/ci.yml`: no PR roda lint, tipos, testes e build **só do que mudou** em relação à branch de
destino; na `main`, tudo. Cache remoto do Turbo com o secret `TURBO_TOKEN` e a variável `TURBO_TEAM`.
