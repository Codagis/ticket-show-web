export type SegOption = { value: string; label: string };

export function useSeg({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return {
    ativo: (opcao: string) => opcao === value,
    escolher: (opcao: string) => onChange(opcao),
  };
}
