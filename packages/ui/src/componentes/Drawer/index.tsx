'use client';

import type { ReactNode } from 'react';

import { Button } from '../Button';
import { useDrawer } from './container';
import './style.css';

export type DrawerProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  subtitle?: ReactNode;
  tag?: ReactNode;
  header?: ReactNode;
};

/** Painel lateral de detalhes. Abas, se houver, vão em header (use o componente Tabs). */
export function Drawer({ title, onClose, children, subtitle, tag, header }: DrawerProps) {
  const { caixa, tituloId } = useDrawer(onClose);
  return (
    <>
      <div aria-hidden="true" className="ts-drawer__fundo" onClick={onClose} />
      <div ref={caixa} role="dialog" aria-modal="true" aria-labelledby={tituloId} tabIndex={-1} className="ts-drawer">
        <div className="ts-drawer__topo">
          <div className="ts-drawer__linha">
            <div className="ts-drawer__textos">
              <div className="ts-drawer__titulo-e-tag">
                <h2 id={tituloId} className="ts-drawer__titulo">
                  {title}
                </h2>
                {tag}
              </div>
              {subtitle && <span className="ts-drawer__subtitulo">{subtitle}</span>}
            </div>
            <Button variant="secondary" size="sm" onClick={onClose} aria-label="Fechar detalhes">
              ✕
            </Button>
          </div>
          {header}
        </div>
        <div className="ts-drawer__corpo">{children}</div>
      </div>
    </>
  );
}
