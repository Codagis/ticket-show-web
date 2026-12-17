'use client';

import { useId, useRef } from 'react';

import { useCaixaDeDialogo } from '../../logica/focaveis';

export function useDrawer(onClose: () => void) {
  const caixa = useRef<HTMLDivElement>(null);
  const tituloId = useId();
  useCaixaDeDialogo(caixa, onClose);
  return { caixa, tituloId };
}
