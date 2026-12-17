## 📦 Monorepo do front: guia para quem vai desenvolver

Repositório: `ticket-show-web` (pnpm workspaces + Turborepo). A API é o `ticket-show-ms`.

### 1. Ideia geral

Um único repositório com **4 sites** e **6 bibliotecas** compartilhadas. Cada pasta com `package.json` é um projeto
independente. O Turborepo sabe quem depende de quem e só reconstrói o que mudou.

Os sites **não conversam entre si**:
- compartilham código: bibliotecas importadas no build;
- compartilham dados: todos chamam a mesma API.

### 2. Estrutura

| Pasta | Pacote | O que é | Stack | Porta | Card |
|---|---|---|---|---|---|
| `apps/cliente` | `@ticketshow/cliente` | Site público, busca, evento, compra, meus ingressos | Next.js 16 (SSR) | 3000 | RNF-07 |
| `apps/organizador` | `@ticketshow/organizador` | Painel do organizador | Vite + React Router | 3001 | RNF-08 |
| `apps/admin` | `@ticketshow/admin` | Painel da equipe da plataforma | Vite + React Router | 3002 | RNF-09 |
| `apps/checkin` | `@ticketshow/checkin` | Portaria, PWA offline | Vite | 3003 | RNF-10 |
| `packages/ui` | `@ticketshow/ui` | Componentes React + Tailwind (visual do protótipo) | | | RNF-11 |
| `packages/mapa-lugares` | `@ticketshow/mapa-lugares` | Mapa de assentos (núcleo TS + componentes) | | | RNF-12 |
| `packages/api` | `@ticketshow/api` | Cliente tipado da API (gerado do OpenAPI) + hooks TanStack Query | | | RNF-13 |
| `packages/auth` | `@ticketshow/auth` | Login OIDC com o Keycloak | | | RNF-14 |
| `packages/utils` | `@ticketshow/utils` | Dinheiro, datas, CPF/CNPJ/telefone em pt-BR | | | RNF-15 |
| `packages/config` | `@ticketshow/config` | ESLint, tsconfig e tokens do Tailwind | | | RNF-06 |
| `e2e` | `@ticketshow/e2e` | Testes ponta a ponta (Playwright) | | | RNF-06 |

Arquivos da raiz:
- `package.json`: os comandos;
- `pnpm-workspace.yaml`: a lista dos projetos;
- `turbo.json`: as tarefas e o cache;
- `.syncpackrc.json`: as regras de versões;
- `.github/workflows/ci.yml`: o CI.

```
        cliente :3000   organizador :3001   admin :3002   checkin :3003
             │                │                 │              │
             │   (todos importam @ticketshow/ui, api, auth, utils no build)
             │                │                 │              │
             ├──── login ─────┴──── Keycloak :8181 ────────────┤
             │                                                 │
             └──────── HTTP /v1/... ──── API (ticket-show-ms) :8081
```

⚠️ Hoje os apps e os pacotes são **esqueletos**: cada app abre só uma página inicial. O conteúdo chega no card de cada um.

### 3. Requisitos e primeira execução

- Node 22 ou mais recente e pnpm (`npm install -g pnpm`). A versão do pnpm fica fixada no campo `packageManager` do `package.json`.
- Back-end e infraestrutura:
  - no `ticket-show-ms`, `docker compose up -d` sobe o banco, o Keycloak, o Mailpit, os arquivos S3 e o simulador de pagamento;
  - a API roda em `http://localhost:8081`.

```bash
pnpm install
pnpm dev                                    # os 4 apps
pnpm --filter @ticketshow/organizador dev   # só um app
```

### 4. Comandos (sempre na raiz)

| Comando | O que faz |
|---|---|
| `pnpm dev` | Sobe os apps em modo desenvolvimento |
| `pnpm build` / `pnpm lint` / `pnpm typecheck` / `pnpm test` | Roda em todos os projetos, com cache |
| `pnpm turbo run build --filter="...[origin/main]"` | Só o que mudou desde a `main` e quem depende disso |
| `pnpm --filter <pacote> <comando>` | Roda um comando num projeto só |
| `pnpm e2e` | Playwright contra os apps rodando. Na primeira vez: `pnpm --filter @ticketshow/e2e exec playwright install chromium` |
| `pnpm deps:check` / `pnpm deps:fix` | Confere ou corrige o alinhamento das versões (syncpack) |
| `pnpm estrutura` | Confere se todo componente segue a estrutura da secção 5.1 |
| `pnpm storybook` | Storybook do `@ticketshow/ui` em http://localhost:6006, com a aba Accessibility (axe) |

### 5. Regras do dia a dia

- **Dependência nova:**
  - adicione com `pnpm --filter @ticketshow/cliente add <lib>`;
  - nunca edite o `package.json` à mão nem rode `npm install` dentro da pasta;
  - use versão **exata**, sem `^`;
  - a mesma lib tem a mesma versão em todo o repositório; `pnpm deps:check` confere.
- **Usar um pacote interno num app:**
  - adicione com `pnpm --filter @ticketshow/organizador add @ticketshow/ui@workspace:*`;
  - importe com `import { Botao } from '@ticketshow/ui'`;
  - no `cliente` (Next), o pacote precisa estar em `transpilePackages` no `next.config.ts`. Todos já estão.
- **Onde colocar o código:**
  - se só um app usa, fica no app; se dois ou mais usam, vai para um pacote;
  - componente visual → `ui`; formatação e validação → `utils`; chamada à API → `api`; login e token → `auth`.
- **Pacote novo:** crie a pasta `packages/<nome>` com três arquivos:
  - `package.json` com `"name": "@ticketshow/<nome>"`, `"private": true` e `"exports": { ".": "./src/index.ts" }`;
  - `tsconfig.json` estendendo `@ticketshow/config/tsconfig/base.json` (ou `react.json`, se tiver React);
  - `eslint.config.js` com `export { default } from '@ticketshow/config/eslint'`.
- **TypeScript estrito:** `strict`, `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes`.
- **ESLint estrito:** `typescript-eslint` strict e as regras de hooks do React. Sem `any` e sem `!` (non-null assertion): trate o caso nulo.
- **Visual:**
  - tokens do protótipo em `packages/config/tailwind.css`, usados no `style.css` de cada componente como `var(--color-accent)`, `var(--color-muted)`, `var(--radius-card)`…;
  - o CSS de entrada de cada app importa `@ticketshow/ui/styles.css`; não defina cores avulsas;
  - antes de criar um componente, veja se já existe no `@ticketshow/ui` (Storybook). Componente novo no `ui` precisa de story: o axe roda sozinho em toda story.
- **Textos da tela em pt-BR.**

### 5.1 Estrutura de um componente (regra do projeto)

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

### 6. Integração com o back-end

- **Base da API:** `http://localhost:8081` em dev. Todas as rotas começam com `/v1`, como nos cards.
- **Contrato:**
  - `GET http://localhost:8081/v1/openapi.json`, com o Swagger UI em `/v1/docs`; só existe em dev e staging;
  - o `@ticketshow/api` gera os tipos a partir dele com `openapi-typescript`. Se o back mudar um campo, o front deixa de compilar;
  - o CI do back publica o contrato como artefato `openapi`.
- **Erros:** vêm sempre como `application/problem+json`, com `{ type, title, status, detail, instance, code, fields?, traceId }`.
  - decida **pelo `code`**, nunca pelo texto. Os códigos estão no catálogo `ErrorCode`, por exemplo `PEDIDO_LUGAR_OCUPADO`, `CUPOM_EXPIRADO` e `KYC_PENDENTE`;
  - o `detail` já vem em pt-BR, pronto para mostrar;
  - `fields` só aparece em erros de validação (400) e mapeia o caminho de cada campo à sua mensagem.
- **Status HTTP:**

  | Status | Significado |
  |---|---|
  | 400 | Validação |
  | 401 | Sem login |
  | 403 | Sem permissão |
  | 404 | Não existe **ou não é seu** |
  | 409 | Conflito (lugar ocupado, lote mudou) |
  | 422 | Regra de negócio |
  | 429 | Limite de pedidos |
  | 500 | Erro interno: mostre o `traceId` |
- **Login:** Keycloak em `http://localhost:8181`. O realm e os clientes chegam no RNF-16; o `@ticketshow/auth`, no RNF-14.
- **Dinheiro:** vem da API em **centavos inteiros**. Formate com `formatarCentavos`, do `@ticketshow/utils`.
- **E-mails:** os que a API envia em dev aparecem no Mailpit, em `http://localhost:8026`.
- **Pagamento:** em dev usa o simulador (cartão aprovado ou recusado, Pix pago). Os cenários estão no README do `ticket-show-ms`.

### 7. Testes

- **Unitários:** Vitest, com os arquivos `*.test.ts` ao lado do código. Rode com `pnpm test`.
- **Acessibilidade:** no `@ticketshow/ui`, o axe roda em todas as stories, há testes de teclado e o contraste AA dos tokens é conferido.
- **Ponta a ponta:** Playwright em `e2e/tests/<app>.spec.ts`, com um projeto por app. As portas estão configuradas em `e2e/playwright.config.ts`.

### 8. CI (`.github/workflows/ci.yml`)

- No **PR**: syncpack, estrutura dos componentes, mais lint, tipos, testes e build **só do que mudou** em relação à branch de destino.
- Na **`main`**: tudo.
- **Cache remoto do Turbo:** configure no GitHub o secret `TURBO_TOKEN` e a variável `TURBO_TEAM`. Sem eles o CI funciona, só que mais lento.

### 9. Pendências conhecidas

- O Vitest está configurado no `utils` e no `ui`. Os outros projetos ganham o script `test` quando tiverem código.
- Os testes E2E estão escritos, mas ainda não foram executados: os navegadores do Playwright não estão instalados.
- O cache remoto do Turbo depende do secret e da variável no GitHub.
- O CORS da API para `localhost:3000–3003` entra no RNF-18, no back-end.
