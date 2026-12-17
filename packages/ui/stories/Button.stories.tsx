import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../src';

const meta = { title: 'Base/Button', component: Button, args: { children: 'Comprar ingresso' } } satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primario: Story = {};
export const Secundario: Story = { args: { variant: 'secondary', children: 'Cancelar' } };
export const Fantasma: Story = { args: { variant: 'ghost', children: 'Ver detalhes' } };
export const Perigo: Story = { args: { variant: 'danger', children: 'Cancelar evento' } };
export const Pequeno: Story = { args: { size: 'sm', children: 'Editar' } };
export const Desabilitado: Story = { args: { disabled: true } };
