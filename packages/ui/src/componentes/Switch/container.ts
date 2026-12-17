export function useSwitch({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return { alternar: () => onChange(!checked) };
}
