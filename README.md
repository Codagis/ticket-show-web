# Ticket Show · Front-end

Monorepo dos apps web da Ticket Show (RNF-06): **pnpm workspaces + Turborepo**, TypeScript estrito, Vitest e
Playwright. **Normas obrigatórias: `docs/NORMAS_DE_DESENVOLVIMENTO.md`.** A API é o repositório `ticket-show-ms` (contrato em `GET /v1/openapi.json`).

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

## Estrutura de componentes e páginas (regra do projeto)

Todo componente (`src/componentes/<Nome>/`) e toda página (`src/paginas/<Nome>/`) é uma pasta com exatamente
`index.tsx` (só HTML), `container.ts` (states, funções e lógica num hook `use<Nome>`) e `style.css` (todo o CSS).
No Next, o `app/**/page.tsx` só reexporta a página. Regras completas em **`docs/NORMAS_DE_DESENVOLVIMENTO.md`**;
`pnpm estrutura` confere tudo (roda no CI).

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
| `pnpm e2e` | Playwright contra os apps rodando (`pnpm dev`), com axe (WCAG 2.2 AA) em 360, 768 e 1280 px; na primeira vez: `pnpm --filter @ticketshow/e2e exec playwright install chromium` |
| `pnpm deps:check` / `deps:fix` | Confere/corrige versões alinhadas e exatas (syncpack) |
| `pnpm comentarios` | Falha se houver comentário no código (normas, secção 4.1) |
| `pnpm estrutura` | Confere a estrutura de componentes e páginas (pasta com `index.tsx`, `container.ts`, `style.css`) |
| `pnpm storybook` / `pnpm build-storybook` | Storybook do design system (`packages/ui`) em http://localhost:6006 |

## Acessibilidade e responsividade (RNF-36)

- Meta WCAG 2.2 AA; regras em `docs/NORMAS_DE_DESENVOLVIMENTO.md` (secções 5, 6 e 9).
- Base global em `packages/config/tailwind.css`: contorno de foco (`:focus-visible`) com o token `accent` em todo
  elemento focável e `prefers-reduced-motion` desligando animações e transições.
- `@ticketshow/ui`: `SkipLink` («Pular para o conteúdo») e `LiveRegion` (anúncio de contadores e resultados).
- `e2e/apoio/acessibilidade.ts`: `testarAcessibilidade('/rota')` roda o axe (`axe-core`, o mesmo do `ui`) com as
  regras WCAG 2.2 AA em 360, 768 e 1280 px, confere que não há rolagem horizontal, que o primeiro Tab tem foco
  visível e que o movimento reduzido é respeitado. Já ligado na página inicial dos quatro apps.

## App organizador (RNF-08)

- `apps/organizador`: SPA Vite + React Router + TanStack Query, em `produtor.ingressos.com` (dev: porta 3001).
- Variáveis (`.env.example`): `VITE_KEYCLOAK_ISSUER`, `VITE_DOMINIOS_PERMITIDOS` e `VITE_API_URL` (dev:
  `http://localhost:8081`).
- Rotas em `src/rotas.tsx`: o layout `LayoutDoPainel` (só para o papel `organizador`, sobre o `PanelLayout` do `ui`) tem o menu Visão geral (`/`),
  Eventos, Participantes, Cupons, Locais, Check-in, Financeiro e Configurações (`src/areas.ts`). O menu mostra só as
  áreas do papel na equipe (REGRAS §3.1).
- As áreas vêm de `GET /v1/org/contexto` (`src/contexto.ts`), carregado uma vez pelo `AuthProvider` e guardado no
  cache do TanStack Query (`['org','contexto']`). Um 403 `AUTH_SEM_PERMISSAO` vale como «sem áreas». O tipo da
  resposta fica no app até o endpoint (T-05.01 Back) entrar no contrato gerado do `@ticketshow/api`. Depois, trocar
  pelo `paths` gerado.
- Cada rota passa pelo `RotaDaArea`: quem não tem a área é redirecionado para a primeira área permitida (o «Somente
  check-in» cai em `/checkin`). Rota desconhecida volta para `/`.
- Produção: `pnpm --filter @ticketshow/organizador build` gera `dist/` estático. O proxy deve servir os arquivos e
  responder `index.html` para qualquer outra rota (no nginx: `try_files $uri /index.html;`). O `vite preview` já faz
  isso.

## App admin (RNF-09)

- `apps/admin`: SPA Vite + React Router + TanStack Query, em `admin.ingressos.com` (dev: porta 3002), na mesma base
  do organizador (`PanelLayout` do `ui`, cliente da API em `src/api.ts`, mesmas variáveis no `.env.example`).
- Só o papel `admin` entra (`RequireRole`). Quem não é admin vê «Acesso restrito», com o botão «Sair e entrar com
  outra conta». Nenhuma rota do painel monta, por isso nenhuma chamada `/v1/admin/*` sai.
- 2FA: quem garante é o Keycloak. O papel `admin` herda `segundo-fator`, e o fluxo `navegador ticket-show` exige o
  TOTP no login (P17). O app não repete a verificação; a API valida o token (RNF-17).
- Menu (`src/menu.ts`, como no protótipo): Visão geral (`/`), Moderação de eventos, Organizadores, Mapas de
  locais, Pedidos e reembolsos, Leads, Pagamentos e gateway, E-mails transacionais. P18 (sub-papéis da equipe)
  segue o padrão: até a fase 9, todo admin vê tudo. Rota desconhecida volta para `/`.
- Sem indexação: `<meta name="robots" content="noindex, nofollow">` no `index.html` e `public/robots.txt` com
  `Disallow: /`.
- Produção: `pnpm --filter @ticketshow/admin build` gera `dist/` estático, servido como o do organizador
  (`try_files $uri /index.html;`). No proxy, mandar também `X-Robots-Tag: noindex, nofollow`; a restrição por
  IP/VPN, se for usada, fica no proxy (`allow`/`deny` no nginx).

## CI

`.github/workflows/ci.yml`: no PR roda lint, tipos, testes e build **só do que mudou** em relação à branch de
destino; na `main`, tudo. Cache remoto do Turbo com o secret `TURBO_TOKEN` e a variável `TURBO_TEAM`.
