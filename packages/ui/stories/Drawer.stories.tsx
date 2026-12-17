import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button, Drawer, Tabs, Tag } from '../src';

const abas = [
  { id: 'resumo', label: 'Resumo' },
  { id: 'historico', label: 'Histórico' },
];

function Exemplo() {
  const [aberto, setAberto] = useState(true);
  const [aba, setAba] = useState('resumo');
  return (
    <>
      <Button onClick={() => setAberto(true)}>Abrir detalhes</Button>
      {aberto && (
        <Drawer
          title="Pedido #10234"
          subtitle="Ana Souza · 2 ingressos"
          tag={<Tag tone="success">Pago</Tag>}
          onClose={() => setAberto(false)}
          header={<Tabs label="Seções do pedido" tabs={abas} value={aba} onChange={setAba} />}
        >
          <p>{aba === 'resumo' ? 'Pista · Lote 1 · R$ 120,00' : 'Pago com Pix às 14:32.'}</p>
        </Drawer>
      )}
    </>
  );
}

const meta = { title: 'Sobreposição/Drawer', component: Drawer, args: { title: 'Pedido', onClose: () => undefined, children: null } } satisfies Meta<typeof Drawer>;
export default meta;

export const ComAbas: StoryObj<typeof meta> = { render: () => <Exemplo /> };
