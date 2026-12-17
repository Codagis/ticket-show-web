export const STATUS_REPETIVEIS = [502, 503, 504];

export type OpcoesDeRepeticao = {
  tentativas?: number;
  esperar?: (ms: number) => Promise<void>;
};

const pausa = (ms: number) => new Promise<void>((pronto) => setTimeout(pronto, ms));

/** fetch que repete só GET e só em 502/503/504, com espera crescente (300 ms, 900 ms…). */
export function fetchComRepeticao(base: typeof fetch, { tentativas = 2, esperar = pausa }: OpcoesDeRepeticao = {}): (pedido: Request) => Promise<Response> {
  return async (pedido) => {
    const repetivel = pedido.method.toUpperCase() === 'GET';
    let resposta = await base(pedido.clone());
    for (let tentativa = 1; tentativa <= tentativas && repetivel && STATUS_REPETIVEIS.includes(resposta.status); tentativa += 1) {
      await esperar(300 * 3 ** (tentativa - 1));
      resposta = await base(pedido.clone());
    }
    return resposta;
  };
}
