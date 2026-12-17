import type { ApiProblem, CodigoDeErro } from '../erros';

type Pertence<Valor, Conjunto> = [Valor] extends [Conjunto] ? true : false;

const codigoDoCatalogoExiste: Pertence<'PEDIDO_LUGAR_OCUPADO', CodigoDeErro> = true;
const codigoInventadoNaoExiste: Pertence<'CODIGO_QUE_NAO_EXISTE', CodigoDeErro> = false;
const traceIdExiste: Pertence<'traceId', keyof ApiProblem> = true;
const campoInventadoNaoExiste: Pertence<'mensagem', keyof ApiProblem> = false;

const problema: ApiProblem = { code: 'VALIDACAO', traceId: '4bf92f3577b34da6', fields: { email: 'E-mail inválido.' } };

export const exemplosDoContrato = [codigoDoCatalogoExiste, codigoInventadoNaoExiste, traceIdExiste, campoInventadoNaoExiste, problema];
