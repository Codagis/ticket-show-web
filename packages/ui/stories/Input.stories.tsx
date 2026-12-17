import type { Meta, StoryObj } from '@storybook/react-vite';

import { Input } from '../src';

const meta = { title: 'Formulário/Input', component: Input, args: { label: 'E-mail', placeholder: 'voce@exemplo.com' } } satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const ComDica: Story = { args: { hint: 'Enviamos o ingresso para este e-mail.' } };
export const ComErro: Story = { args: { error: 'Informe um e-mail válido.', defaultValue: 'ana@' } };
