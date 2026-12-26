export interface paths {
    "/v1/admin/jobs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ApiProblem: {
            type?: string;
            title?: string;
            status?: number;
            detail?: string;
            instance?: string;
            code: "VALIDACAO" | "REQUISICAO_INVALIDA" | "AUTH_NAO_AUTENTICADO" | "PAGAMENTO_RECUSADO" | "AUTH_SEM_PERMISSAO" | "EQUIPE_PAPEL_SEM_ACESSO" | "COMPRADOR_BLOQUEADO" | "STAFF_PAUSADO" | "STAFF_AGUARDANDO" | "RECURSO_NAO_ENCONTRADO" | "ESTADO_INVALIDO" | "PEDIDO_LUGAR_OCUPADO" | "LOTE_MUDOU" | "IDEMPOTENCIA_CONFLITO" | "EVENTO_NAO_A_VENDA" | "EVENTO_INCOMPLETO" | "EVENTO_DATA_PASSADA" | "SESSAO_SEM_NOME" | "SESSAO_COM_VENDAS" | "INGRESSO_TIPO_COM_VENDAS" | "LOTE_NAO_ATIVO" | "INGRESSO_ESGOTADO" | "LIMITE_POR_PEDIDO" | "LUGAR_INVALIDO" | "RESERVA_EXPIRADA" | "MEIA_NAO_PERMITIDA" | "MEIA_DOCUMENTO_OBRIGATORIO" | "CUPOM_INVALIDO" | "CUPOM_EXPIRADO" | "CUPOM_ESGOTADO" | "CUPOM_NAO_SE_APLICA" | "FORMA_PAGAMENTO_INDISPONIVEL" | "PEDIDO_NAO_PENDENTE" | "PEDIDO_NAO_PAGO" | "REEMBOLSO_VALOR_INVALIDO" | "REEMBOLSO_FORA_DO_PRAZO" | "TRANSFERENCIA_NAO_PERMITIDA" | "KYC_PENDENTE" | "SAQUE_VALOR_INVALIDO" | "SAQUE_SEM_CONTA" | "ARQUIVO_TIPO_INVALIDO" | "ARQUIVO_GRANDE_DEMAIS" | "REGRA_NEGOCIO" | "LIMITE_REQUISICOES" | "ERRO_INTERNO";
            fields?: {
                [key: string]: string;
            };
            traceId: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ApiProblem"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ApiProblem"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ApiProblem"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ApiProblem"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ApiProblem"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ApiProblem"];
                };
            };
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ApiProblem"];
                };
            };
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ApiProblem"];
                };
            };
        };
    };
}
