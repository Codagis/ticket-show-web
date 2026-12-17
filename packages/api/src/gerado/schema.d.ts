// Gerado por `pnpm --filter @ticketshow/api gerar` a partir de openapi/openapi.json. Não editar à mão.

export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** @description Erro no formato RFC 9457 (application/problem+json) com o código estável do catálogo. */
        ApiProblem: {
            /**
             * @description URI do tipo do problema.
             * @example about:blank
             */
            type?: string;
            /**
             * @description Resumo do erro, para o usuário.
             * @example Lugar ocupado
             */
            title?: string;
            /**
             * Format: int32
             * @description Status HTTP.
             * @example 409
             */
            status?: number;
            /**
             * @description Mensagem em pt-BR pronta para mostrar ao usuário.
             * @example O lugar C105 acabou de ser ocupado. Escolha outro.
             */
            detail?: string;
            /**
             * @description Rota que gerou o erro.
             * @example /v1/pedidos
             */
            instance?: string;
            /**
             * @description Código estável do catálogo; o front decide pelo código, nunca pelo texto.
             * @enum {string}
             */
            code: "VALIDACAO" | "AUTH_NAO_AUTENTICADO" | "PAGAMENTO_RECUSADO" | "AUTH_SEM_PERMISSAO" | "EQUIPE_PAPEL_SEM_ACESSO" | "COMPRADOR_BLOQUEADO" | "STAFF_PAUSADO" | "STAFF_AGUARDANDO" | "RECURSO_NAO_ENCONTRADO" | "ESTADO_INVALIDO" | "PEDIDO_LUGAR_OCUPADO" | "LOTE_MUDOU" | "IDEMPOTENCIA_CONFLITO" | "EVENTO_NAO_A_VENDA" | "EVENTO_INCOMPLETO" | "EVENTO_DATA_PASSADA" | "SESSAO_SEM_NOME" | "SESSAO_COM_VENDAS" | "INGRESSO_TIPO_COM_VENDAS" | "LOTE_NAO_ATIVO" | "INGRESSO_ESGOTADO" | "LIMITE_POR_PEDIDO" | "LUGAR_INVALIDO" | "RESERVA_EXPIRADA" | "MEIA_NAO_PERMITIDA" | "MEIA_DOCUMENTO_OBRIGATORIO" | "CUPOM_INVALIDO" | "CUPOM_EXPIRADO" | "CUPOM_ESGOTADO" | "CUPOM_NAO_SE_APLICA" | "FORMA_PAGAMENTO_INDISPONIVEL" | "PEDIDO_NAO_PENDENTE" | "PEDIDO_NAO_PAGO" | "REEMBOLSO_VALOR_INVALIDO" | "REEMBOLSO_FORA_DO_PRAZO" | "TRANSFERENCIA_NAO_PERMITIDA" | "KYC_PENDENTE" | "SAQUE_VALOR_INVALIDO" | "SAQUE_SEM_CONTA" | "ARQUIVO_TIPO_INVALIDO" | "ARQUIVO_GRANDE_DEMAIS" | "LIMITE_REQUISICOES" | "ERRO_INTERNO";
            /**
             * @description Erros por campo (só em VALIDACAO): caminho do campo e mensagem.
             * @example {
             *       "itens[0].lugar": "Lugar ocupado"
             *     }
             */
            fields?: {
                [key: string]: string;
            };
            /**
             * @description Identificador para achar a requisição no log.
             * @example 4bf92f3577b34da6
             */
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
export type operations = Record<string, never>;
