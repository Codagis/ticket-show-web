import type { Meta, StoryObj } from '@storybook/react-vite';

import { EventSections } from '../src';

const meta = {
  title: 'Eventos/EventSections',
  component: EventSections,
  args: {
    sections: [
      { id: 1, type: 'text', title: 'Sobre o evento', on: true, text: 'Uma noite de jazz ao ar livre.\nTraga sua canga.' },
      { id: 2, type: 'sched', title: 'Programação', on: true, rows: [['18:00', 'Abertura dos portões'], ['20:00', 'Show principal']] },
      { id: 3, type: 'lineup', title: 'Atrações', on: true, rows: [['Quarteto Aurora', 'jazz contemporâneo']] },
      { id: 4, type: 'faq', title: 'Perguntas frequentes', on: true, rows: [['Posso levar cadeira?', 'Sim, cadeiras baixas são permitidas.']] },
      { id: 5, type: 'info', title: 'Informações importantes', on: true, picks: ['Meia-entrada', 'Intérprete de Libras'] },
      { id: 6, type: 'text', title: 'Seção desligada', on: false, text: 'Não aparece.' },
    ],
  },
} satisfies Meta<typeof EventSections>;
export default meta;

export const Todas: StoryObj<typeof meta> = {};
