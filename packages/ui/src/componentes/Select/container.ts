import type { ReactNode } from 'react';

import { useCampo } from '../Campo/container';

export type SelectOption = { value: string; label: string };

export function useSelect(props: { id?: string | undefined; hint?: ReactNode; error?: string | undefined; className?: string | undefined }) {
  return useCampo({ ...props, tipo: 'ts-select' });
}
