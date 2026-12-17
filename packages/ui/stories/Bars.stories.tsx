import type { Meta, StoryObj } from '@storybook/react-vite';

import { Bars } from '../src';

const meta = {
  title: 'Dados/Bars',
  component: Bars,
  args: { values: [12, 18, 9, 22, 30, 26, 41], description: 'Ingressos vendidos por dia na última semana: de 9 a 41 por dia.', labels: ['seg', 'dom'] },
} satisfies Meta<typeof Bars>;
export default meta;

export const Semana: StoryObj<typeof meta> = {};
