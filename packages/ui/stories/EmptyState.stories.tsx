import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button, EmptyState } from '../src';

const meta = {
  title: 'Feedback/EmptyState',
  component: EmptyState,
  args: { title: 'Nenhum evento ainda', text: 'Crie o primeiro evento para começar a vender.', action: <Button>Criar evento</Button> },
} satisfies Meta<typeof EmptyState>;
export default meta;

export const Padrao: StoryObj<typeof meta> = {};
