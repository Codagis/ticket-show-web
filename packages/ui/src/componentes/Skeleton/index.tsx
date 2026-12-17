import { useSkeleton } from './container';
import './style.css';

/** Placeholder de carregamento. O leitor de tela ouve só o texto de label. */
export function Skeleton({ lines = 3, label = 'Carregando…' }: { lines?: number; label?: string }) {
  const { linhas } = useSkeleton(lines);
  return (
    <div role="status" aria-busy="true" className="ts-skeleton">
      <span className="ts-skeleton__leitor">{label}</span>
      {linhas.map((largura, i) => (
        <div key={i} aria-hidden="true" className="ts-skeleton__linha" style={{ width: largura }} />
      ))}
    </div>
  );
}
