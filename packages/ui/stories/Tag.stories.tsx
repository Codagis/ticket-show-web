import type { Meta, StoryObj } from '@storybook/react-vite';

import { Tag } from '../src';

const meta = { title: 'Base/Tag', component: Tag, args: { children: 'À venda' } } satisfies Meta<typeof Tag>;
export default meta;

export const TodosOsTons: StoryObj<typeof meta> = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Tag tone="neutral">Rascunho</Tag>
      <Tag tone="muted">Encerrado</Tag>
      <Tag tone="info">Em análise</Tag>
      <Tag tone="success">À venda</Tag>
      <Tag tone="warning">Ajustes pedidos</Tag>
      <Tag tone="danger">Recusado</Tag>
      <Tag tone="purple">Reembolsado</Tag>
    </div>
  ),
};
