import type { Meta, StoryObj } from '@storybook/react-vite';

import { Select } from '../src';

const meta = {
  title: 'Formulário/Select',
  component: Select,
  args: {
    label: 'Parcelamento máximo',
    options: [
      { value: '1', label: 'À vista' },
      { value: '3', label: '3x' },
      { value: '12', label: '12x' },
    ],
  },
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const ComPlaceholder: Story = { args: { placeholder: 'Escolha', error: 'Escolha uma opção.' } };
