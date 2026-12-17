import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Tabs } from '../src';

const abas = [
  { id: 'vendas', label: 'Vendas' },
  { id: 'participantes', label: 'Participantes' },
  { id: 'checkin', label: 'Check-in' },
];

function Exemplo() {
  const [aba, setAba] = useState('vendas');
  return (
    <Tabs label="Painel do evento" tabs={abas} value={aba} onChange={setAba}>
      <p>Conteúdo da aba {aba}.</p>
    </Tabs>
  );
}

const meta = { title: 'Navegação/Tabs', component: Tabs, args: { label: 'Painel', tabs: abas, value: 'vendas', onChange: () => undefined } } satisfies Meta<typeof Tabs>;
export default meta;

export const Interativo: StoryObj<typeof meta> = { render: () => <Exemplo /> };
