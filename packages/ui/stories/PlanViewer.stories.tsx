import type { Meta, StoryObj } from '@storybook/react-vite';

import { PlanViewer } from '../src';

const planta =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="#fff"/>' +
      '<rect x="200" y="20" width="200" height="40" fill="#16161a"/><text x="300" y="46" fill="#fff" font-size="18" text-anchor="middle">PALCO</text>' +
      '<rect x="60" y="100" width="480" height="260" fill="none" stroke="#2f4be0" stroke-width="3"/></svg>',
  );

const meta = {
  title: 'Locais/PlanViewer',
  component: PlanViewer,
  args: { src: planta, kind: 'image', title: 'Planta · Teatro Municipal', subtitle: 'Enviada em 10/12/2026', note: 'Camarote no 1º andar.', downloadUrl: planta },
} satisfies Meta<typeof PlanViewer>;
export default meta;

export const Imagem: StoryObj<typeof meta> = {};
