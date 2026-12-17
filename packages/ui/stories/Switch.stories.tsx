import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Switch } from '../src';

function Exemplo({ disabled = false }: { disabled?: boolean }) {
  const [ligado, setLigado] = useState(true);
  return <Switch checked={ligado} onChange={setLigado} label="Mostrar seção" disabled={disabled} />;
}

const meta = { title: 'Formulário/Switch', component: Switch, args: { checked: true, onChange: () => undefined, label: 'Mostrar seção' } } satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Interativo: Story = { render: () => <Exemplo /> };
export const Desabilitado: Story = { render: () => <Exemplo disabled /> };
