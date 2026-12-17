import type { ApiProblem, CodigoDeErro } from '../erros';

const codigoDoCatalogo: CodigoDeErro = 'PEDIDO_LUGAR_OCUPADO';

// @ts-expect-error código fora do catálogo do back não compila
const codigoInventado: CodigoDeErro = 'CODIGO_QUE_NAO_EXISTE';

const problema: ApiProblem = { code: 'VALIDACAO', traceId: '4bf92f3577b34da6', fields: { email: 'E-mail inválido.' } };

// @ts-expect-error campo que não existe no contrato não compila
const campoInventado: ApiProblem = { code: 'VALIDACAO', traceId: 'x', mensagem: 'não existe' };

export const exemplosDoContrato = [codigoDoCatalogo, codigoInventado, problema, campoInventado];
