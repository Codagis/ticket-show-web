import type { ReactNode } from 'react';

import { useCampo } from '../Campo/container';

export function useTextarea(props: { id?: string | undefined; hint?: ReactNode; error?: string | undefined; className?: string | undefined }) {
  return useCampo({ ...props, tipo: 'ts-textarea' });
}
