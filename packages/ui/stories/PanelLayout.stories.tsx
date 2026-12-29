import type { Meta, StoryObj } from '@storybook/react-vite';

import { PanelLayout } from '../src';

const meta = {
  title: 'Navegação/PanelLayout',
  component: PanelLayout,
  args: {
    brand: 'Ticket Show · Organizador',
    userName: 'Marina Duarte',
    items: [
      { href: '/', label: 'Visão geral', exact: true },
      { href: '/eventos', label: 'Eventos' },
      { href: '/financeiro', label: 'Financeiro' },
    ],
    currentPath: '/eventos',
    onNavigate: () => undefined,
    onSignOut: () => undefined,
    children: <h1>Eventos</h1>,
  },
} satisfies Meta<typeof PanelLayout>;
export default meta;

export const Padrao: StoryObj<typeof meta> = {};

export const Admin: StoryObj<typeof meta> = {
  args: { brand: 'Ticket Show · Admin', userName: 'Equipe Ticket Show', currentPath: '/', children: <h1>Visão geral</h1> },
};
