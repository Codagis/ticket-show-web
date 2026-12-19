const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const VALOR_EM_REAIS = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/;

export function formatarCentavos(centavos: number): string {
  if (!Number.isInteger(centavos)) {
    throw new RangeError('Valor em centavos precisa ser inteiro.');
  }
  return real.format(centavos / 100);
}

export function lerReais(texto: string): number {
  const limpo = texto.replace(/R\$/i, '').replace(/[\s\u00a0]/g, '');
  const partes = VALOR_EM_REAIS.exec(limpo);
  if (!partes) {
    throw new RangeError('Valor em reais inválido.');
  }
  const [, inteiros = '', centavos = ''] = partes;
  const total = Number(inteiros.replace(/\./g, '')) * 100 + Number(centavos.padEnd(2, '0'));
  if (!Number.isSafeInteger(total)) {
    throw new RangeError('Valor em reais grande demais.');
  }
  return total;
}
