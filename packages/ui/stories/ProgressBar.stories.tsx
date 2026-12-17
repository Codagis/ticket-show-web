import type { Meta, StoryObj } from '@storybook/react-vite';

import { ProgressBar } from '../src';

const meta = { title: 'Dados/ProgressBar', component: ProgressBar, args: { value: 320, max: 500, label: 'Lotação: 320 de 500' } } satisfies Meta<typeof ProgressBar>;
export default meta;

export const Lotacao: StoryObj<typeof meta> = {};
