'use client';

import { useEffect, useRef, type RefObject } from 'react';

const SELETOR =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), ' +
  'textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

export function focaveis(raiz: HTMLElement): HTMLElement[] {
  return Array.from(raiz.querySelectorAll<HTMLElement>(SELETOR)).filter((el) => !el.hasAttribute('hidden'));
}

/** Prende o foco dentro da caixa enquanto ela está aberta, fecha no Esc e devolve o foco ao sair. */
export function useCaixaDeDialogo(caixa: RefObject<HTMLElement | null>, onFechar: () => void): void {
  const fechar = useRef(onFechar);
  useEffect(() => {
    fechar.current = onFechar;
  });
  useEffect(() => {
    const anterior = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const raiz = caixa.current;
    if (raiz) {
      const primeiro = focaveis(raiz)[0];
      (primeiro ?? raiz).focus();
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key === 'Escape') {
        evento.preventDefault();
        fechar.current();
        return;
      }
      if (evento.key !== 'Tab' || !raiz) {
        return;
      }
      const lista = focaveis(raiz);
      const primeiro = lista[0];
      const ultimo = lista[lista.length - 1];
      if (!primeiro || !ultimo) {
        evento.preventDefault();
        return;
      }
      if (evento.shiftKey && document.activeElement === primeiro) {
        evento.preventDefault();
        ultimo.focus();
        return;
      }
      if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primeiro.focus();
      }
    }
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('keydown', tecla);
      anterior?.focus();
    };
  }, [caixa]);
}
