/** Rotas de dinheiro (REGRAS §5.2): o POST leva Idempotency-Key. Pedido só na criação; os demais em qualquer nível. */
export const ROTAS_COM_IDEMPOTENCIA: readonly RegExp[] = [
  /\/v1\/pedidos\/?$/,
  /\/(pagamentos|reembolsos|saques|chargebacks?)(\/|$)/,
];

export function exigeIdempotencia(metodo: string, caminho: string): boolean {
  return metodo.toUpperCase() === 'POST' && ROTAS_COM_IDEMPOTENCIA.some((rota) => rota.test(caminho));
}

/**
 * Chave para repetir a MESMA operação sem cobrar duas vezes: gere uma por intenção do usuário (ex.: ao abrir o
 * checkout) e reenvie a mesma se ele tentar de novo. Sem chave explícita, o cliente gera uma por requisição.
 */
export function novaChaveDeIdempotencia(): string {
  return crypto.randomUUID();
}

export function comIdempotencia(chave: string): { 'Idempotency-Key': string } {
  return { 'Idempotency-Key': chave };
}
