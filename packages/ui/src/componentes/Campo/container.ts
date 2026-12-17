import { useId, type ReactNode } from 'react';

import { cx } from '../../logica/cx';

export type CampoBaseProps = { label: ReactNode; hint?: ReactNode; error?: string | undefined };

type Entrada = { id?: string | undefined; hint?: ReactNode; error?: string | undefined; className?: string | undefined; tipo: string };

export function useCampo({ id, hint, error, className, tipo }: Entrada) {
  const gerado = useId();
  const campoId = id ?? gerado;
  const descricao = [hint ? `${campoId}-dica` : '', error ? `${campoId}-erro` : ''].filter(Boolean).join(' ');
  return {
    campoId,
    descricao: descricao || undefined,
    invalido: error ? true : undefined,
    classe: cx('ts-campo__controle', tipo, className),
  };
}
