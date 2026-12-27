import type { Meta, StoryObj } from '@storybook/react-vite';

import { LiveRegion } from '../src';

const meta = { title: 'Feedback/LiveRegion', component: LiveRegion, args: { text: '12 eventos encontrados' } } satisfies Meta<typeof LiveRegion>;
export default meta;

export const Visivel: StoryObj<typeof meta> = {};

export const SoParaLeitorDeTela: StoryObj<typeof meta> = { args: { text: 'Restam 4 minutos para concluir a compra', visuallyHidden: true } };

export const Urgente: StoryObj<typeof meta> = { args: { text: 'O lugar escolhido acabou de ser vendido', assertive: true } };
