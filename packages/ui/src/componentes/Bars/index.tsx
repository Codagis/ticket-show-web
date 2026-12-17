import { useBars } from './container';
import './style.css';

export type BarsProps = {
  values: number[];
  description: string;
  labels?: [string, string];
  height?: number;
  format?: (value: number, index: number) => string;
};

/** Gráfico de barras simples; a última barra fica em destaque. description é lido pelo leitor de tela. */
export function Bars({ values, description, labels, height = 170, format = (v) => String(v) }: BarsProps) {
  const { barras, area } = useBars({ values, height });
  return (
    <figure className="ts-barras">
      <div role="img" aria-label={description} className="ts-barras__area" style={area}>
        {barras.map((barra, i) => (
          <div key={i} title={format(barra.valor, i)} className="ts-barras__coluna">
            <div className={barra.destaque ? 'ts-barras__barra ts-barras__barra--destaque' : 'ts-barras__barra'} style={{ height: barra.altura }} />
          </div>
        ))}
      </div>
      {labels && (
        <figcaption className="ts-barras__legenda">
          <span>{labels[0]}</span>
          <span>{labels[1]}</span>
        </figcaption>
      )}
    </figure>
  );
}
