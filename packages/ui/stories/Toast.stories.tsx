import type { Meta, StoryObj } from '@storybook/react-vite';

import { Toast } from '../src';

const meta = { title: 'Feedback/Toast', component: Toast, args: { text: 'Evento salvo.' } } satisfies Meta<typeof Toast>;
export default meta;

export const Visivel: StoryObj<typeof meta> = {};
