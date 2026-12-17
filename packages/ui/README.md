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

Esse arquivo traz as variáveis dos tokens. O CSS de cada componente está no `style.css` da pasta dele e entra no
app sozinho quando o componente é importado. O tema do login do Keycloak usa `@ticketshow/ui/keycloak.css` (CSS
puro, ver o comentário no arquivo).

## Componentes

Button, Campo (rótulo, dica e erro), Input, Textarea, Select, Seg, Switch, Modal, Drawer, Toast, Tag, Tabs, Pager, SearchBox, Kpi, EmptyState,
Skeleton, Bars, ProgressBar, EventCard, EventSections, VenueForm, PlanViewer.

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
