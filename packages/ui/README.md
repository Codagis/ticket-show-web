# @ticketshow/ui

Design system dos apps (RNF-11): React + Tailwind 4 com os tokens do protótipo (`@ticketshow/config/tailwind.css`).

## Uso

```ts
import { Button, Modal, EventCard } from '@ticketshow/ui';
```

No CSS de entrada do app (em vez do `@ticketshow/config/tailwind.css`):

```css
@import '@ticketshow/ui/styles.css';
```

Esse arquivo traz os tokens e manda o Tailwind ler as classes deste pacote. O tema do login do Keycloak usa
`@ticketshow/ui/keycloak.css` (CSS puro, ver o comentário no arquivo).

## Componentes

Button, Input, Textarea, Select, Seg, Switch, Modal, Drawer, Toast, Tag, Tabs, Pager, SearchBox, Kpi, EmptyState,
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
| `pnpm --filter @ticketshow/ui test` | Vitest: axe em todas as stories, teclado e contraste dos tokens |

Componente novo: arquivo em `src/componentes`, export no `src/index.ts` e um `*.stories.tsx` (os testes de
acessibilidade rodam sozinhos em toda story).
