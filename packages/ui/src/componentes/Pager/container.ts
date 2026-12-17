type Entrada = { page: number; pages: number; total: number; size: number };

export function usePager({ page, pages, total, size }: Entrada) {
  const numeros = [...new Set([1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages))].sort((a, b) => a - b);
  return {
    vazio: pages <= 1 && total === 0,
    umaPagina: pages <= 1,
    de: (page - 1) * size + 1,
    ate: Math.min(total, page * size),
    numeros,
    pulo: (indice: number) => {
      const anterior = numeros[indice - 1];
      const atual = numeros[indice];
      return anterior !== undefined && atual !== undefined && atual - anterior > 1;
    },
  };
}
