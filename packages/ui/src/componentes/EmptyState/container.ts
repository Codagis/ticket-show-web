import type { ReactNode } from 'react';

export function useEmptyState(text: ReactNode) {
  return { temTexto: text !== undefined && text !== null && text !== '' };
}
