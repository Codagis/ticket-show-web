const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatarCentavos(centavos: number): string {
  if (!Number.isInteger(centavos)) {
    throw new RangeError('Valor em centavos precisa ser inteiro.');
  }
  return real.format(centavos / 100);
}
