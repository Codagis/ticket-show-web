import { cx, foco } from '../classes';

export type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
};

export function Switch({ checked, onChange, label, disabled = false }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        'flex h-[26px] w-11 shrink-0 cursor-pointer rounded-full border-0 p-[3px] transition-colors motion-reduce:transition-none',
        'disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'justify-end bg-accent' : 'justify-start bg-input',
        foco,
      )}
    >
      <span className="size-5 rounded-full bg-surface" />
    </button>
  );
}
