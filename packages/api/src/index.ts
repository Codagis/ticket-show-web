export { criarClienteApi, type ClienteApi, type OpcoesDoCliente } from './cliente';
export { ErroApi, type ApiProblem, type CodigoDeErro } from './erros';
export { comIdempotencia, exigeIdempotencia, novaChaveDeIdempotencia, ROTAS_COM_IDEMPOTENCIA } from './cabecalhos';
export { fetchComRepeticao, STATUS_REPETIVEIS } from './repeticao';
export { criarQueryClient } from './consultas';
export type { components, paths } from './gerado/schema';
