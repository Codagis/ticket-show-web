import type { Meta, StoryObj } from '@storybook/react-vite';

import { SkipLink } from '../src';

const meta = { title: 'Navegação/SkipLink', component: SkipLink } satisfies Meta<typeof SkipLink>;
export default meta;

export const Padrao: StoryObj<typeof meta> = {};

export const OutroAlvo: StoryObj<typeof meta> = { args: { target: 'lista-de-lugares', label: 'Pular para a lista de lugares' } };
