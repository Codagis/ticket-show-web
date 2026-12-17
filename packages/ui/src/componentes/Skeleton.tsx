const larguras = ['100%', '92%', '76%', '84%', '60%'];

/** Placeholder de carregamento. O leitor de tela ouve só o texto de label. */
export function Skeleton({ lines = 3, label = 'Carregando…' }: { lines?: number; label?: string }) {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-2.5">
      <span className="sr-only">{label}</span>
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="h-4 animate-pulse rounded-md bg-line motion-reduce:animate-none"
          style={{ width: larguras[i % larguras.length] }}
        />
      ))}
    </div>
  );
}
