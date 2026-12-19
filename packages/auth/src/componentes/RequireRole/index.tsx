'use client';

import { Portao } from '../Portao';
import { useRequireRole, type RequireRoleProps } from './container';
import './style.css';

export function RequireRole({ papeis, children, carregando, semPermissao }: RequireRoleProps) {
  const { permitir } = useRequireRole(papeis);
  return (
    <Portao permitir={permitir} carregando={carregando} semPermissao={semPermissao}>
      {children}
    </Portao>
  );
}

export type { RequireRoleProps };
