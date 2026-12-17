'use client';

import { useState, type CSSProperties } from 'react';

import { cx } from '../../logica/cx';

export function usePlanViewer(kind: 'pdf' | 'image') {
  const [zoom, setZoom] = useState(1);
  const [ajustada, setAjustada] = useState(true);
  const [giro, setGiro] = useState(0);

  function aproximar(fator: number) {
    setAjustada(false);
    setZoom((atual) => Math.max(0.2, Math.min(5, Math.round(atual * fator * 100) / 100)));
  }

  function ajustar() {
    setAjustada(true);
    setZoom(1);
  }

  const deitada = giro % 180 !== 0;
  const tamanho: CSSProperties = ajustada
    ? { maxWidth: deitada ? 'calc(100vh - 240px)' : '100%', maxHeight: deitada ? '100%' : 'calc(100vh - 240px)' }
    : { width: `${zoom * 100}%`, maxWidth: 'none' };

  return {
    imagem: kind === 'image',
    textoDoZoom: ajustada ? 'Ajustada' : `${Math.round(zoom * 100)}%`,
    classeDaArea: cx('ts-planta__area', !ajustada && 'ts-planta__area--livre', kind === 'pdf' && 'ts-planta__area--pdf'),
    estiloDaImagem: { transform: `rotate(${giro}deg)`, ...tamanho },
    diminuir: () => aproximar(1 / 1.25),
    aumentar: () => aproximar(1.25),
    aproximarComDuploClique: () => aproximar(ajustada ? 1.6 : 1.25),
    ajustar,
    girar: () => {
      ajustar();
      setGiro((atual) => (atual + 90) % 360);
    },
  };
}
