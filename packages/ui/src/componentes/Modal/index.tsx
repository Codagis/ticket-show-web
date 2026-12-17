'use client';

import type { ReactNode } from 'react';

import { Button } from '../Button';
import { useModal } from './container';
import './style.css';

export type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
};

export function Modal({ title, onClose, children, footer, width = 480 }: ModalProps) {
  const { caixa, tituloId, largura } = useModal({ onClose, width });
  return (
    <>
      <div aria-hidden="true" className="ts-modal__fundo" onClick={onClose} />
      <div ref={caixa} role="dialog" aria-modal="true" aria-labelledby={tituloId} tabIndex={-1} style={largura} className="ts-modal">
        <div className="ts-modal__topo">
          <h2 id={tituloId} className="ts-modal__titulo">
            {title}
          </h2>
          <Button variant="secondary" size="sm" onClick={onClose} aria-label="Fechar">
            ✕
          </Button>
        </div>
        {children}
        {footer && <div className="ts-modal__rodape">{footer}</div>}
      </div>
    </>
  );
}
