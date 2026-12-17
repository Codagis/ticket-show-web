import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Pager } from '../src';

function Exemplo({ dark = false }: { dark?: boolean }) {
  const [pagina, setPagina] = useState(2);
  return (
    <div style={dark ? { background: '#16161A', padding: 16 } : undefined}>
      <Pager page={pagina} pages={13} total={312} size={25} onPage={setPagina} label="participantes" dark={dark} />
    </div>
  );
}

const meta = { title: 'Navegação/Pager', component: Pager, args: { page: 1, pages: 13, total: 312, size: 25, onPage: () => undefined } } satisfies Meta<typeof Pager>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Claro: Story = { render: () => <Exemplo /> };
export const Escuro: Story = { render: () => <Exemplo dark /> };
export const UmaPagina: Story = { args: { page: 1, pages: 1, total: 8, size: 25, label: 'pedidos' } };
