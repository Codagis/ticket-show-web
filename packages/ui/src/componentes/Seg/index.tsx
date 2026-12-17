import { useSeg, type SegOption } from './container';
import './style.css';

export type SegProps = {
  label: string;
  options: SegOption[];
  value: string;
  onChange: (value: string) => void;
};

/** Botões segmentados: escolha única entre poucas opções (filtros, visões). */
export function Seg({ label, options, value, onChange }: SegProps) {
  const { ativo, escolher } = useSeg({ value, onChange });
  return (
    <div role="group" aria-label={label} className="ts-seg">
      {options.map((opcao) => (
        <button key={opcao.value} type="button" aria-pressed={ativo(opcao.value)} onClick={() => escolher(opcao.value)} className="ts-seg__opcao">
          {opcao.label}
        </button>
      ))}
    </div>
  );
}
