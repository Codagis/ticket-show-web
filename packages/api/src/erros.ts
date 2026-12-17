import type { components } from './gerado/schema';

export type ApiProblem = components['schemas']['ApiProblem'];

/** Códigos do catálogo do back (ErrorCode) e os dois que só o front produz. */
export type CodigoDeErro = ApiProblem['code'] | 'REDE_INDISPONIVEL' | 'RESPOSTA_INVALIDA';

/** Erro de qualquer chamada à API, já no formato do contrato (RFC 9457). Decida sempre pelo code, nunca pelo texto. */
export class ErroApi extends Error {
  readonly status: number;
  readonly code: CodigoDeErro;
  readonly title: string;
  readonly detail: string;
  readonly fields: Readonly<Record<string, string>>;
  readonly traceId: string | undefined;

  constructor(dados: { status: number; code: CodigoDeErro; title?: string | undefined; detail?: string | undefined; fields?: Record<string, string> | undefined; traceId?: string | undefined }) {
    const detail = dados.detail ?? 'Não foi possível concluir a operação. Tente de novo.';
    super(detail);
    this.name = 'ErroApi';
    this.status = dados.status;
    this.code = dados.code;
    this.title = dados.title ?? detail;
    this.detail = detail;
    this.fields = dados.fields ?? {};
    this.traceId = dados.traceId;
  }

  /** Mensagem de validação de um campo do formulário (ex.: "email" ou "itens[0].lugar"). */
  porCampo(nome: string): string | undefined {
    return this.fields[nome];
  }

  temCodigo(...codigos: CodigoDeErro[]): boolean {
    return codigos.includes(this.code);
  }

  static async deResposta(resposta: Response): Promise<ErroApi> {
    const corpo: unknown = await resposta.clone().json().catch(() => undefined);
    if (!ehProblema(corpo)) {
      return new ErroApi({ status: resposta.status, code: 'RESPOSTA_INVALIDA', traceId: resposta.headers.get('X-Request-Id') ?? undefined });
    }
    return new ErroApi({ ...corpo, status: corpo.status ?? resposta.status });
  }

  static deFalhaDeRede(): ErroApi {
    return new ErroApi({ status: 0, code: 'REDE_INDISPONIVEL', detail: 'Sem conexão com o servidor. Verifique a internet e tente de novo.' });
  }
}

function ehProblema(corpo: unknown): corpo is ApiProblem {
  return typeof corpo === 'object' && corpo !== null && typeof (corpo as { code?: unknown }).code === 'string';
}
