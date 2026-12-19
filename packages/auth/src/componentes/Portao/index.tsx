'use client';

import { usePortao, type PortaoProps } from './container';
import './style.css';

export function Portao({ permitir, children, carregando, semPermissao }: PortaoProps) {
  const { situacao, tentarDeNovo } = usePortao({ permitir });

  if (situacao === 'liberado') {
    return <>{children}</>;
  }
  if (situacao === 'negado') {
    return semPermissao ?? <p className="ts-portao__aviso">Você não tem acesso a esta página.</p>;
  }
  if (situacao === 'erro') {
    return (
      <div className="ts-portao" role="alert">
        <p className="ts-portao__aviso">Não foi possível entrar. Tente de novo.</p>
        <button type="button" className="ts-portao__botao" onClick={tentarDeNovo}>
          Tentar de novo
        </button>
      </div>
    );
  }
  return (
    carregando ?? (
      <p className="ts-portao__aviso" role="status">
        Entrando…
      </p>
    )
  );
}

export type { PortaoProps };
