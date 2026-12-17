import { cx, foco } from '../classes';

export type SegOption = { value: string; label: string };

export type SegProps = {
  label: string;
  options: SegOption[];
  value: string;
  onChange: (value: string) => void;
};

/** Botões segmentados: escolha única entre poucas opções (filtros, visões). */
export function Seg({ label, options, value, onChange }: SegProps) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap gap-0.5 rounded-input bg-soft p-[3px]">
      {options.map((opcao) => {
        const ativo = opcao.value === value;
        return (
          <button
            key={opcao.value}
            type="button"
            aria-pressed={ativo}
            onClick={() => onChange(opcao.value)}
            className={cx(
              'min-h-[34px] cursor-pointer rounded-lg border-0 px-3 text-[13px] font-semibold',
              ativo ? 'bg-surface text-ink shadow-sm' : 'bg-transparent text-muted',
              foco,
            )}
          >
            {opcao.label}
          </button>
        );
      })}
    </div>
  );
}
