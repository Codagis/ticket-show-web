import { useState } from 'react';

import { Button, classesDoBotao } from './Button';

export type PlanViewerProps = {
  src: string;
  kind: 'pdf' | 'image';
  title: string;
  subtitle?: string;
  note?: string;
  downloadUrl?: string;
};

/** Visualizador da planta do local: imagem com zoom e giro, ou PDF embutido. Recebe a URL já pronta (ex.: pré-assinada). */
export function PlanViewer({ src, kind, title, subtitle, note, downloadUrl }: PlanViewerProps) {
  const [zoom, setZoom] = useState(1);
  const [ajustada, setAjustada] = useState(true);
  const [giro, setGiro] = useState(0);
  const imagem = kind === 'image';

  function aproximar(fator: number) {
    setAjustada(false);
    setZoom((atual) => Math.max(0.2, Math.min(5, Math.round(atual * fator * 100) / 100)));
  }

  const deitada = giro % 180 !== 0;
  const tamanho = ajustada
    ? { maxWidth: deitada ? 'calc(100vh - 240px)' : '100%', maxHeight: deitada ? '100%' : 'calc(100vh - 240px)' }
    : { width: `${zoom * 100}%`, maxWidth: 'none' };

  return (
    <div className="flex min-h-[calc(100vh-120px)] flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h1 className="m-0 font-display text-[22px] font-bold">{title}</h1>
          {subtitle && <span className="text-[13px] text-muted">{subtitle}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {imagem && (
            <>
              <Button variant="secondary" size="sm" aria-label="Diminuir" onClick={() => aproximar(1 / 1.25)}>
                −
              </Button>
              <span aria-live="polite" className="min-w-[52px] text-center text-[13px] font-semibold">
                {ajustada ? 'Ajustada' : `${Math.round(zoom * 100)}%`}
              </span>
              <Button variant="secondary" size="sm" aria-label="Aumentar" onClick={() => aproximar(1.25)}>
                +
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setAjustada(true);
                  setZoom(1);
                }}
              >
                Ajustar à tela
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setAjustada(true);
                  setZoom(1);
                  setGiro((atual) => (atual + 90) % 360);
                }}
              >
                Girar ↻
              </Button>
            </>
          )}
          {downloadUrl && (
            <a className={classesDoBotao('secondary', 'sm')} href={downloadUrl} download>
              Baixar
            </a>
          )}
        </div>
      </div>
      {note && (
        <div className="rounded-input bg-info-bg px-3 py-2.5 text-[13px] text-[#173C8F]">
          <strong>Observações do organizador:</strong> {note}
        </div>
      )}
      <div
        className={
          ajustada
            ? 'flex min-h-[480px] flex-1 items-center justify-center overflow-auto rounded-card border border-line bg-soft p-4'
            : 'flex min-h-[480px] flex-1 items-start justify-start overflow-auto rounded-card border border-line bg-soft p-4'
        }
      >
        {imagem && (
          <img
            src={src}
            alt={title}
            onDoubleClick={() => aproximar(ajustada ? 1.6 : 1.25)}
            className="rounded-md bg-surface shadow-md"
            style={{ transform: `rotate(${giro}deg)`, ...tamanho }}
          />
        )}
        {!imagem && <iframe title={title} src={src} className="min-h-[calc(100vh-200px)] w-full border-0" />}
      </div>
      {imagem && <span className="text-xs text-muted">Dica: use + e − ou dê dois cliques na imagem para aproximar.</span>}
    </div>
  );
}
