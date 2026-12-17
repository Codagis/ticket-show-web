import type { Meta, StoryObj } from '@storybook/react-vite';

import { Textarea } from '../src';

const meta = { title: 'Formulário/Textarea', component: Textarea, args: { label: 'Observações', hint: 'Opcional' } } satisfies Meta<typeof Textarea>;
export default meta;

export const Padrao: StoryObj<typeof meta> = {};
