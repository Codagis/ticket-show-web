const LARGURAS = ['100%', '92%', '76%', '84%', '60%'];

export function useSkeleton(lines: number) {
  return { linhas: Array.from({ length: lines }, (_, i) => LARGURAS[i % LARGURAS.length] ?? '100%') };
}
