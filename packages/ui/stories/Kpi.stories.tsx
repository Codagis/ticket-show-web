import type { Meta, StoryObj } from '@storybook/react-vite';

import { Kpi } from '../src';

const meta = { title: 'Dados/Kpi', component: Kpi, args: { name: 'Vendido', value: 'R$ 48.320,00', sub: '+12% na semana', subTone: 'success' } } satisfies Meta<typeof Kpi>;
export default meta;

export const Padrao: StoryObj<typeof meta> = {};
