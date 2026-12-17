import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Seg } from '../src';

const opcoes = [
  { value: 'todos', label: 'Todos' },
  { value: 'entraram', label: 'Entraram' },
  { value: 'faltam', label: 'Faltam' },
];

function Exemplo() {
  const [valor, setValor] = useState('todos');
  return <Seg label="Filtrar por entrada" options={opcoes} value={valor} onChange={setValor} />;
}

const meta = { title: 'Formulário/Seg', component: Seg, args: { label: 'Filtrar por entrada', options: opcoes, value: 'todos', onChange: () => undefined } } satisfies Meta<typeof Seg>;
export default meta;

export const Interativo: StoryObj<typeof meta> = { render: () => <Exemplo /> };
