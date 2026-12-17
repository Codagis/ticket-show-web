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

Pacotes internos se chamam `@ticketshow/<nome>` e entram como `workspace:*`. Os apps e pacotes ainda são
esqueletos: o conteúdo chega no card de cada um.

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

## CI

`.github/workflows/ci.yml`: no PR roda lint, tipos, testes e build **só do que mudou** em relação à branch de
destino; na `main`, tudo. Cache remoto do Turbo com o secret `TURBO_TOKEN` e a variável `TURBO_TEAM`.
