import type { Meta, StoryObj } from '@storybook/react-vite';

import { Campo } from '../src';

const meta = {
  title: 'Formulário/Campo',
  component: Campo,
  args: { id: 'campo-exemplo', label: 'Telefone', hint: 'Com DDD.', error: 'Telefone incompleto.', children: <input id="campo-exemplo" className="ts-campo__controle" /> },
} satisfies Meta<typeof Campo>;
export default meta;

export const ComDicaEErro: StoryObj<typeof meta> = {};
