import { useSwitch } from './container';
import './style.css';

export type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
};

export function Switch({ checked, onChange, label, disabled = false }: SwitchProps) {
  const { alternar } = useSwitch({ checked, onChange });
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} title={label} disabled={disabled} onClick={alternar} className="ts-switch">
      <span className="ts-switch__bolinha" />
    </button>
  );
}
