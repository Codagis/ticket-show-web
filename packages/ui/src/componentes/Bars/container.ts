export function useBars({ values, height }: { values: number[]; height: number }) {
  const maximo = Math.max(1, ...values);
  return {
    area: { height, gap: values.length > 20 ? 2 : 6 },
    barras: values.map((valor, i) => ({
      valor,
      altura: `${Math.max(2, (valor / maximo) * 100)}%`,
      destaque: i === values.length - 1,
    })),
  };
}
