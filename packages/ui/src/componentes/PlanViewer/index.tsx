'use client';

import { Button } from '../Button';
import { classesDoBotao } from '../Button/container';
import { usePlanViewer } from './container';
import './style.css';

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
  const v = usePlanViewer(kind);
  return (
    <div className="ts-planta">
      <div className="ts-planta__topo">
        <div className="ts-planta__textos">
          <h1 className="ts-planta__titulo">{title}</h1>
          {subtitle && <span className="ts-planta__subtitulo">{subtitle}</span>}
        </div>
        <div className="ts-planta__acoes">
          {v.imagem && (
            <>
              <Button variant="secondary" size="sm" aria-label="Diminuir" onClick={v.diminuir}>
                −
              </Button>
              <span aria-live="polite" className="ts-planta__zoom">
                {v.textoDoZoom}
              </span>
              <Button variant="secondary" size="sm" aria-label="Aumentar" onClick={v.aumentar}>
                +
              </Button>
              <Button variant="secondary" size="sm" onClick={v.ajustar}>
                Ajustar à tela
              </Button>
              <Button variant="secondary" size="sm" onClick={v.girar}>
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
        <div className="ts-planta__nota">
          <strong>Observações do organizador:</strong> {note}
        </div>
      )}
      <div className={v.classeDaArea}>
        {v.imagem && <img src={src} alt={title} onDoubleClick={v.aproximarComDuploClique} className="ts-planta__imagem" style={v.estiloDaImagem} />}
        {!v.imagem && <iframe title={title} src={src} className="ts-planta__pdf" />}
      </div>
      {v.imagem && <span className="ts-planta__dica">Dica: use + e − ou dê dois cliques na imagem para aproximar.</span>}
    </div>
  );
}
