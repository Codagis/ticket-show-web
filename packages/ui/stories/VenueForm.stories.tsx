import type { Meta, StoryObj } from '@storybook/react-vite';

import { VenueForm } from '../src';

const meta = {
  title: 'Locais/VenueForm',
  component: VenueForm,
  args: { modo: 'novo', onEnviar: () => Promise.resolve(), onFechar: () => undefined },
} satisfies Meta<typeof VenueForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NovoLocal: Story = {};
export const NovaPlanta: Story = { args: { modo: 'planta', inicial: { nome: 'Teatro Municipal' } } };
export const SoDados: Story = { args: { modo: 'dados', inicial: { nome: 'Teatro Municipal', endereco: 'Praça Ramos, s/n', cidade: 'São Paulo – SP' } } };
