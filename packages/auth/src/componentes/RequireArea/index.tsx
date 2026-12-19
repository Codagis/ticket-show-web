'use client';

import { Portao } from '../Portao';
import { useRequireArea, type RequireAreaProps } from './container';
import './style.css';

export function RequireArea({ area, children, carregando, semPermissao }: RequireAreaProps) {
  const { permitir } = useRequireArea(area);
  return (
    <Portao
      permitir={permitir}
      carregando={carregando}
      semPermissao={semPermissao ?? <p className="ts-require-area__aviso">Seu papel na equipe não dá acesso a esta área.</p>}
    >
      {children}
    </Portao>
  );
}

export type { RequireAreaProps };
