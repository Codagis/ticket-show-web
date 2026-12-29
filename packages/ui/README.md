# @ticketshow/ui

Design system dos apps (RNF-11): React + Tailwind 4 com os tokens do protótipo (`@ticketshow/config/tailwind.css`).

## Uso

```ts
import { Button, Modal, EventCard } from '@ticketshow/ui';
```

No CSS de entrada do app:

```css
@import '@ticketshow/ui/styles.css';
```

Esse arquivo traz as variáveis dos tokens e a base do Tailwind. O CSS de cada componente está no `style.css` da
pasta dele e entra no app sozinho quando o componente é importado.

**Tema do login (Keycloak):** `@ticketshow/ui/keycloak.css` é CSS puro (sem Tailwind) para o tema `keycloak.v2`
(variáveis do PatternFly). O tema do RNF-16 copia o arquivo para `theme/<nome>/login/resources/css/` e o declara em
`theme.properties` com `parent=keycloak.v2` e `styles=css/keycloak.css`.

## Componentes

Button, Campo (rótulo, dica e erro), Input, Textarea, Select, Seg, Switch, Modal, Drawer, Toast, LiveRegion, SkipLink, Tag, Tabs, Pager, SearchBox, Kpi, EmptyState,
Skeleton, Bars, ProgressBar, EventCard, EventSections, VenueForm, PlanViewer, PanelLayout.

- `Toast`: mantenha o componente montado e troque só o `text`; assim o leitor de tela anuncia cada aviso.
- `LiveRegion`: anúncio para contadores e resultados (`role="status"`; `assertive` vira `role="alert"`;
  `visuallyHidden` deixa só para o leitor de tela). Como no `Toast`, fica montada e só o `text` muda.
- `PanelLayout`: layout dos painéis (organizador e admin): topo com marca, usuário e «Sair», menu e
  `<main id="conteudo">`, com o `SkipLink`. Não depende do router: os itens são `<a href>`, o item de
  `currentPath` ganha `aria-current="page"`, e o clique simples chama `onNavigate(href)` (Ctrl/⌘+clique abre noutra
  aba como num link comum). No app: `onNavigate={(rota) => void navigate(rota)}` e `currentPath={useLocation().pathname}`.
- `SkipLink`: primeiro elemento do layout, leva ao `#conteudo` (ou ao `target` dado); só aparece quando recebe foco.
- `VenueForm` tem 3 modos: `novo` (dados + planta), `planta` (só uma nova planta) e `dados` (só nome, endereço e
  cidade).
- Componentes só desenham: nada aqui chama a API. `VenueForm` entrega os dados em `onEnviar`; `PlanViewer` recebe
  a URL do arquivo; `EventCard` aceita o `Link` do Next/React Router em `link`.
- Acessibilidade: tudo usável por teclado (Modal/Drawer prendem o foco, fecham no Esc e devolvem o foco; Tabs com
  setas/Home/End), rótulos ligados aos campos, contraste AA nos tokens.

## Comandos

| Comando | O que faz |
|---|---|
| `pnpm --filter @ticketshow/ui storybook` | Storybook em http://localhost:6006 (aba Accessibility com o axe) |
| `pnpm --filter @ticketshow/ui build-storybook` | Gera o Storybook estático em `storybook-static/` |
| `pnpm --filter @ticketshow/ui test` | Vitest: estrutura das pastas, axe em todas as stories, teclado e contraste |

Componente novo: pasta `src/componentes/<Nome>/` com `index.tsx` (HTML), `container.ts` (hook `use<Nome>` com
states, funções e lógica) e `style.css` (CSS com classes `ts-`); export no `src/index.ts`; story em
`stories/<Nome>.stories.tsx`. Os testes falham se faltar a story ou se a pasta fugir da estrutura, e o axe roda
sozinho em toda story.
