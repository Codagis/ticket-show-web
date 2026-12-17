import type { Meta, StoryObj } from '@storybook/react-vite';

import { EventCard } from '../src';

const meta = {
  title: 'Eventos/EventCard',
  component: EventCard,
  args: {
    href: '#evento',
    evento: {
      titulo: 'Quarteto Aurora · Jazz no Parque',
      categoria: 'Música',
      inicio: '2027-03-20T23:00:00Z',
      local: 'Teatro Municipal',
      cidade: 'São Paulo – SP',
      precoMinimoCentavos: 6000,
      esgotado: false,
      vendendoRapido: true,
      sessoes: 3,
    },
  },
  decorators: [(Story) => <div style={{ maxWidth: 280 }}>{Story()}</div>],
} satisfies Meta<typeof EventCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Esgotado: Story = { args: { evento: { ...meta.args.evento, esgotado: true, sessoes: 1 } } };
export const Gratis: Story = { args: { evento: { ...meta.args.evento, precoMinimoCentavos: 0, vendendoRapido: false } } };
