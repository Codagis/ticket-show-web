# Normas de desenvolvimento do front-end (Ticket Show)

Regras obrigatórias para todo código do monorepo `ticket-show-web`: apps (`apps/*`) e pacotes (`packages/*`). O que
estiver aqui prevalece sobre o «Como implementar» dos cards. O guia de uso do monorepo (comandos, integração com a
API) está em `docs/GUIA_DO_MONOREPO.md`; as normas da API estão no `ticket-show-ms`.

Sumário: 1. Stack · 2. Estrutura de componentes e páginas · 3. Onde fica cada coisa · 4. TypeScript e lint ·
4.1 Sem comentários no código · 5. CSS e visual · 6. Acessibilidade · 7. Textos · 8. Integração com a API · 9. Testes · 10. Dependências ·
11. Git e pull requests · 12. Checklist antes do PR

---

## 1. Stack

| Item | Versão / ferramenta |
|---|---|
| Monorepo | pnpm workspaces + Turborepo |
| Linguagem | TypeScript 6 estrito |
| App `cliente` | Next.js 16 (App Router, SSR) |
| Apps `organizador`, `admin`, `checkin` | Vite 8 + React Router |
| UI | React 19, CSS por componente, tokens em `packages/config/tailwind.css` |
| Testes | Vitest + Testing Library + axe-core; Playwright em `e2e/` |
| Design system | `@ticketshow/ui`, documentado no Storybook |

---

## 2. Estrutura de componentes e páginas

### 2.1 A regra dos 3 arquivos

**Todo componente e toda página é uma pasta com o nome dele, com exatamente 3 arquivos:**

| Arquivo | Conteúdo | Pode | Não pode |
|---|---|---|---|
| `index.tsx` | Só o HTML (JSX) | Chamar o hook do container, ler o que ele devolve, compor outros componentes | `useState`, `useEffect`, `useRef` ou qualquer hook; regras, cálculos, chamadas à API |
| `container.ts` | Todos os states, funções e lógica | Hooks, cálculos, validações, formatação, chamadas aos pacotes `api`/`auth`/`utils` | JSX; importar CSS |
| `style.css` | Todo o CSS do componente | Classes do componente, media queries, animações | Estilos de outros componentes; seletores globais (`body`, `h1`…) |

```
src/componentes/Modal/          src/paginas/ListaDeEventos/
├── index.tsx                   ├── index.tsx
├── container.ts                ├── container.ts
└── style.css                   └── style.css
```

- O `container.ts` exporta um hook com o nome `use<Nome>` (ex.: `useModal`, `useListaDeEventos`) que devolve
  tudo de que o `index.tsx` precisa: dados prontos para exibir, textos já montados, classes e funções de evento.
- O `index.tsx` importa o hook e o CSS assim:

```tsx
import { useModal } from './container';
import './style.css';

export function Modal({ title, onClose, children }: ModalProps) {
  const { caixa, tituloId } = useModal({ onClose });
  return (
    <div ref={caixa} role="dialog" aria-labelledby={tituloId} className="ts-modal">
      <h2 id={tituloId} className="ts-modal__titulo">{title}</h2>
      {children}
    </div>
  );
}
```

- Componente sem lógica também tem `container.ts` (ex.: o hook só monta a classe a partir das props). A estrutura
  é sempre a mesma, para ninguém precisar adivinhar onde está cada coisa.
- Funções puras que outros precisam usar (ex.: `validarPlanta`, `dataDoCard`) ficam no `container.ts` do
  componente dono e são exportadas de lá.
- Lógica comum a vários componentes do mesmo pacote fica em `src/logica/` (ex.: `useCaixaDeDialogo`), nunca
  duplicada.
- Stories (`packages/ui/stories/`) e testes (`src/testes/`) ficam **fora** da pasta do componente.

### 2.2 Componentes

- Pasta em `src/componentes/<Nome>/`, nome em **PascalCase**.
- `index.tsx` exporta o componente **nomeado** (`export function Modal`) e o tipo das props (`ModalProps`).
- Componentes do `@ticketshow/ui` entram no `src/index.ts` do pacote e ganham uma story em `stories/<Nome>.stories.tsx`.

### 2.3 Páginas

- Pasta em `src/paginas/<Nome>/`, nome em **PascalCase** e no singular ou como a tela se chama
  (`Inicio`, `DetalheDoEvento`, `Checkout`).
- `index.tsx` exporta a página como **default** (`export default function Checkout`).
- A página monta a tela com componentes; pedaços da tela que tenham lógica própria viram componentes em
  `src/componentes/`.
- **Apps Vite** (`organizador`, `admin`, `checkin`): a rota aponta direto para a página
  (`{ path: '/eventos', element: <ListaDeEventos /> }`).
- **App `cliente` (Next.js):** o Next exige o arquivo `app/<rota>/page.tsx`. Ele **só reexporta** a página, sem
  JSX nem lógica:

```tsx
// apps/cliente/src/app/evento/[id]/page.tsx
export { default } from '@/paginas/DetalheDoEvento';
```

  Se a rota precisar de `metadata`/`generateMetadata`, eles vêm do `container.ts` da página e a página os
  reexporta no `index.tsx`; o `page.tsx` reexporta os dois: `export { default, generateMetadata } from '@/paginas/DetalheDoEvento';`.
- Página do Next renderizada no servidor (sem state): o `container.ts` exporta funções `async` de carga
  (ex.: `carregarEvento(id)`) em vez de um hook, e o `index.tsx` faz só `const evento = await carregarEvento(id);`.
- `layout.tsx` (Next) e `main.tsx` (Vite) são arquivos do framework: ficam mínimos (providers, rotas, CSS de
  entrada) e não seguem a regra dos 3 arquivos.

### 2.4 Server e client (só no `cliente`)

- Componente ou página com state, ref, efeito ou evento do navegador: `'use client';` na primeira linha do
  `index.tsx` **e** do `container.ts`.
- Funções de um container `'use client'` não podem ser chamadas em código de servidor.

### 2.5 Verificação automática

`pnpm estrutura` (`scripts/verificar-estrutura.mjs`) roda no CI e falha se:

- uma pasta em `src/componentes` ou `src/paginas` não tiver exatamente os 3 arquivos, ou houver arquivo solto;
- o `index.tsx` não importar `./container` e `./style.css`, ou usar hooks;
- o `container.ts` importar CSS;
- um `app/**/page.tsx` do Next fizer algo além de reexportar de `@/paginas/...`.

---

## 3. Onde fica cada coisa

| O quê | Onde |
|---|---|
| Usado por um app só | `apps/<app>/src/componentes` ou `src/paginas` |
| Visual usado por 2 ou mais apps | `packages/ui` |
| Formatação e validação (dinheiro, datas, CPF/CNPJ, telefone) | `packages/utils` |
| Chamadas à API e tipos do contrato | `packages/api` |
| Login, token e sessão | `packages/auth` |
| Mapa de lugares | `packages/mapa-lugares` |
| ESLint, tsconfig e tokens | `packages/config` |

- Antes de criar um componente, procure no Storybook do `@ticketshow/ui` (`pnpm storybook`).
- Pacote não importa app; app não importa outro app.
- Pacotes internos entram como `workspace:*` e são importados pelo nome (`@ticketshow/ui`), nunca por caminho
  relativo (`../../packages/...`).

---

## 4. TypeScript e lint

- `strict`, `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes` ligados (`@ticketshow/config/tsconfig`).
  Não desligue regras por arquivo.
- Proibido `any`, `@ts-ignore`, `@ts-expect-error` e o operador `!` (non-null assertion): trate o caso nulo.
- ESLint estrito (`typescript-eslint` strict + regras de hooks do React), sem `eslint-disable`.
- Nomes: componentes e páginas em PascalCase; hooks `use<Nome>`; funções, variáveis e props internas em
  português e camelCase (`formatarCentavos`, `aoSoltar`). Props de componentes do design system seguem os nomes
  usuais do React em inglês (`onClose`, `disabled`, `label`), para casar com os atributos HTML.

### 4.1 Sem comentários no código

**Nenhum comentário em nenhum arquivo de código do front:** `.ts`, `.tsx`, `.js`, `.mjs`, `.css`, `.yml`. Isso
inclui JSDoc (`/** */`), comentários de linha (`//`), de bloco (`/* */`), `{/* */}` no JSX e `#` no YAML.

- O código se explica pelos nomes: componente, hook, função, variável e classe CSS com nomes que dizem o que
  fazem (`novaChaveDeIdempotencia`, `ts-pager__botao`). Se precisou de comentário, renomeie ou extraia uma função.
- O que não cabe no nome (como usar um pacote, por que uma regra existe, passos de configuração) vai para o
  README do pacote, para estas normas ou para o PR.
- Diretivas também não: nada de `eslint-disable`, `@ts-ignore` nem `@ts-expect-error`. Corrija a causa; em teste de
  tipos, use asserções de tipo (ex.: `const existe: Pertence<'traceId', keyof ApiProblem> = true;`).
- Arquivos gerados também saem sem comentários (o gerador do `@ticketshow/api` remove as descrições do OpenAPI;
  elas estão no Swagger). Única exceção: `next-env.d.ts`, gerado pelo Next e fora do git.
- `pnpm comentarios` confere tudo e roda no CI; `node scripts/verificar-comentarios.mjs --remover` apaga os que
  encontrar.

---

## 5. CSS e visual

- Todo CSS no `style.css` da pasta. Sem classes utilitárias do Tailwind no JSX e sem `style={{…}}` com valores
  fixos; `style` inline só para valores calculados em tempo de execução (largura de barra, URL de capa).
- Nome das classes (padrão BEM com prefixo):
  - componente: `ts-<componente>`, `ts-<componente>__<parte>`, `ts-<componente>--<variação>`
    (ex.: `ts-modal__titulo`, `ts-botao--sm`);
  - página: `ts-pg-<pagina>` (ex.: `ts-pg-checkout__resumo`).
- Cores, fontes e raios **só pelos tokens**: `var(--color-accent)`, `var(--color-muted)`, `var(--font-display)`,
  `var(--radius-card)`… (definidos em `packages/config/tailwind.css`). Cor nova vira token, não valor solto.
- Estado visual por atributo ARIA quando existir (`[aria-pressed='true']`, `[aria-selected='true']`,
  `[aria-invalid='true']`), em vez de classe extra.
- Respeite `prefers-reduced-motion` em animações e transições. A base (`packages/config/tailwind.css`) já zera a
  duração de animações e transições quando o sistema pede movimento reduzido; não force duração com `!important`.
- Mobile primeiro nas telas do participante e do check-in; testar em 360 px de largura.
- Larguras de referência (RNF-36): o CSS base é o do celular (360 px) e cresce com `@media (min-width: 768px)`
  (tablet) e `@media (min-width: 1280px)` (computador). Nenhuma tela pode ter rolagem horizontal nessas três
  larguras (o e2e confere).
- O CSS de entrada de cada app importa só `@ticketshow/ui/styles.css` (tokens). Fontes são carregadas pelo app,
  hospedadas localmente (sem Google Fonts, por causa da LGPD).

---

## 6. Acessibilidade (critério de aceite de todo card)

- Meta: **WCAG 2.2 AA** (RNF-36). A compra completa e o trabalho do organizador têm de funcionar só com teclado e
  com leitor de tela (NVDA).
- Tudo usável só com teclado: ordem de Tab lógica, foco visível (`:focus-visible` com o contorno do token
  `accent`; a base já põe esse contorno em todo elemento focável), nada que só funcione com mouse.
- Layout de app com cabeçalho ou menu começa com `SkipLink` do `ui` («Pular para o conteúdo») e tem
  `<main id="conteudo" tabIndex={-1}>`.
- Elemento clicável é `<button>` ou `<a href>`, nunca `<div onClick>`.
- Todo campo tem rótulo ligado (`Input`, `Select`, `Textarea` do `ui` já fazem isso); dica e erro ligados por
  `aria-describedby`; erro marcado com `aria-invalid`.
- Modais e painéis: usar `Modal`/`Drawer` do `ui` (prendem o foco, fecham no Esc e devolvem o foco).
- Avisos dinâmicos em região `role="status"` (`Toast`) ou `role="alert"` (erros). Contadores e resultados que
  mudam na tela (total de resultados da busca, tempo restante da reserva, lugares escolhidos) usam `LiveRegion`
  do `ui`, sempre montada, trocando só o `text`; contagem regressiva anuncia em marcos (ex.: a cada minuto), não a
  cada segundo.
- Mapa de lugares sempre com a alternativa «Escolher por lista» (RNF-12), com os mesmos lugares e preços.
- Imagens com `alt` (vazio se decorativas); gráficos com descrição em texto (`Bars` exige `description`).
- Contraste **AA**: texto ≥ 4,5:1, bordas e controles ≥ 3:1. Use os tokens (já verificados por teste); cor nova
  entra no teste de contraste do `ui`.

---

## 7. Textos

- Toda a interface em **português do Brasil** («usuário», «celular», «senha», «CPF»).
- Mensagens de erro da API: mostrar o `detail` que a API devolve; não reescrever.
- Dinheiro, datas e documentos sempre pelos formatadores do `@ticketshow/utils`.

---

## 8. Integração com a API

- Toda chamada passa pelo `@ticketshow/api` (cliente tipado gerado do `/v1/openapi.json`), chamada no
  `container.ts`. Nunca `fetch` solto em componente, e nunca chamada à API dentro do `@ticketshow/ui`
  (componentes do `ui` recebem dados e callbacks).
- Decidir pelo `code` do erro (`application/problem+json`), nunca pelo texto. Erro 400 traz `fields`: mostrar no
  campo certo. Erro 500: mostrar o `traceId`.
- Dinheiro chega e sai em **centavos inteiros**; nunca fazer conta com valor em reais.
- Datas de evento no fuso do evento.
- Nada de dados pessoais (CPF, e-mail, telefone) em `localStorage`, logs ou URL. Token só em memória (RNF-14).

---

## 9. Testes

- Lógica de `container.ts` e funções de `utils`: Vitest, cobrindo o caminho feliz e os erros.
- Componente do `ui`: story obrigatória; o axe roda sozinho em todas as stories; comportamento de teclado com
  Testing Library + `user-event`.
- Fluxos de ponta a ponta (compra, check-in, publicação de evento): Playwright em `e2e/`.
- Toda página nova entra no e2e com `testarAcessibilidade('<rota>')` (`e2e/apoio/acessibilidade.ts`): axe com as
  regras WCAG 2.2 AA (inclui contraste, que o jsdom não mede) em 360, 768 e 1280 px, sem rolagem horizontal, foco
  visível no primeiro Tab e movimento reduzido.
- Teste que falha é corrigido na causa; nunca apagado, pulado (`.skip`) ou enfraquecido.

---

## 10. Dependências

- Adicionar sempre pelo pnpm: `pnpm --filter <pacote> add <lib>`.
- Versão **exata** (sem `^` nem `~`) e a mesma em todo o monorepo: `pnpm deps:check` (syncpack) no CI.
- Dependência nova só quando o card pede ou com acordo no PR; preferir o que já existe no monorepo.
- Scripts de instalação de pacotes ficam bloqueados por padrão (`allowBuilds` no `pnpm-workspace.yaml`):
  liberar só com justificativa.

---

## 11. Git e pull requests

Mesmo padrão do back-end:

- Branch `<TIPO>_<4_PALAVRAS>` em maiúsculas, sem acentos (ex.: `FEAT_CRIANDO_TELA_CHECKOUT_CLIENTE`).
- Commits Conventional Commits: `<tipo>(<escopo>): <descrição no imperativo>`; escopo é o app ou pacote
  (`cliente`, `organizador`, `admin`, `checkin`, `ui`, `api`, `auth`, `utils`, `mapa-lugares`, `config`, `e2e`).
  Ex.: `feat(cliente): adiciona pagina de checkout`.
- PR pequeno, um assunto, com prints ou link do Storybook quando mexer no visual.

---

## 12. Checklist antes do PR

- [ ] Todo componente e página novos em pasta com `index.tsx`, `container.ts` e `style.css` (`pnpm estrutura`).
- [ ] Nenhum hook nem regra no `index.tsx`; nenhum JSX no `container.ts`; todo CSS no `style.css`.
- [ ] Rotas do Next (`page.tsx`) só reexportam a página.
- [ ] Nenhum comentário no código (`pnpm comentarios`).
- [ ] Classes com prefixo `ts-`/`ts-pg-` e cores só por token.
- [ ] Componente novo do `ui` com story e exportado no `src/index.ts`.
- [ ] Teclado, rótulos, foco e contraste AA conferidos.
- [ ] Textos em pt-BR; dinheiro e datas pelos formatadores do `utils`.
- [ ] Chamadas à API só pelo `@ticketshow/api`, no container.
- [ ] `pnpm turbo run lint typecheck test build build-storybook`, `pnpm estrutura`, `pnpm comentarios` e
      `pnpm deps:check` passando.
- [ ] README/guia atualizados se o modo de trabalhar mudou.
