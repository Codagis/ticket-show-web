'use client';

import { useId, useRef } from 'react';

import { useCaixaDeDialogo } from '../../logica/focaveis';

export function useModal({ onClose, width }: { onClose: () => void; width: number }) {
  const caixa = useRef<HTMLDivElement>(null);
  const tituloId = useId();
  useCaixaDeDialogo(caixa, onClose);
  return { caixa, tituloId, largura: { width: `min(${width}px, 94vw)` } };
}
