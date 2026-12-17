import type { Meta, StoryObj } from '@storybook/react-vite';

import { SearchBox } from '../src';

const meta = {
  title: 'Navegação/SearchBox',
  component: SearchBox,
  args: { value: '', onSearch: () => undefined, label: 'Buscar eventos', placeholder: 'Show, teatro, cidade…' },
} satisfies Meta<typeof SearchBox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Arredondada: Story = { args: { round: true } };
