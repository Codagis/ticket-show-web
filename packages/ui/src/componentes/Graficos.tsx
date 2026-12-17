export type BarsProps = {
  values: number[];
  description: string;
  labels?: [string, string];
  height?: number;
  format?: (value: number, index: number) => string;
};

/** Gráfico de barras simples; a última barra fica em destaque. description é lido pelo leitor de tela. */
export function Bars({ values, description, labels, height = 170, format = (v) => String(v) }: BarsProps) {
  const maximo = Math.max(1, ...values);
  return (
    <figure className="m-0 flex flex-col gap-1.5">
      <div role="img" aria-label={description} className="flex items-end border-b border-line" style={{ height, gap: values.length > 20 ? 2 : 6 }}>
        {values.map((valor, i) => (
          <div key={i} title={format(valor, i)} className="flex h-full min-w-0 flex-1 items-end">
            <div
              className={i === values.length - 1 ? 'w-full rounded-t-md bg-accent' : 'w-full rounded-t-md bg-accent/45'}
              style={{ height: `${Math.max(2, (valor / maximo) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      {labels && (
        <figcaption className="flex justify-between text-xs text-muted">
          <span>{labels[0]}</span>
          <span>{labels[1]}</span>
        </figcaption>
      )}
    </figure>
  );
}

export type ProgressBarProps = { value: number; max: number; label: string };

export function ProgressBar({ value, max, label }: ProgressBarProps) {
  const parte = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="h-2 overflow-hidden rounded-full bg-soft">
      <span className="block h-full rounded-full bg-accent" style={{ width: `${parte}%` }} />
    </div>
  );
}
