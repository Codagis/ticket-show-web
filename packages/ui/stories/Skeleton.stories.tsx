import type { Meta, StoryObj } from '@storybook/react-vite';

import { Skeleton } from '../src';

const meta = { title: 'Feedback/Skeleton', component: Skeleton, args: { lines: 4 } } satisfies Meta<typeof Skeleton>;
export default meta;

export const Padrao: StoryObj<typeof meta> = {};
