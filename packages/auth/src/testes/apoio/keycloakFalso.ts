export const AUTORIDADE = 'http://kc.teste/realms/ticket-show';

function base64Url(texto: string): string {
  return btoa(String.fromCharCode(...new TextEncoder().encode(texto)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function jwt(claims: Record<string, unknown>): string {
  return `${base64Url(JSON.stringify({ alg: 'none', typ: 'JWT' }))}.${base64Url(JSON.stringify(claims))}.assinatura`;
}

export interface OpcoesToken {
  sub?: string;
  papeis?: string[];
  validadeSegundos?: number;
  nome?: string;
  extra?: Record<string, unknown>;
}

export function accessToken(opcoes: OpcoesToken = {}): string {
  const agora = Math.floor(Date.now() / 1000);
  return jwt({
    iss: AUTORIDADE,
    sub: opcoes.sub ?? '01940000-0000-7000-8000-000000000003',
    aud: ['ticket-show-ms', 'account'],
    iat: agora,
    exp: agora + (opcoes.validadeSegundos ?? 300),
    email: 'org@demo.com',
    name: opcoes.nome ?? 'Marina Duarte',
    realm_access: { roles: opcoes.papeis ?? ['participante', 'organizador', 'segundo-fator'] },
    ...opcoes.extra,
  });
}

export function idToken(sub = '01940000-0000-7000-8000-000000000003', clientId = 'ticket-show-cliente'): string {
  const agora = Math.floor(Date.now() / 1000);
  return jwt({ iss: AUTORIDADE, sub, aud: clientId, iat: agora, exp: agora + 300, email: 'org@demo.com' });
}

async function desafio(verificador: string): Promise<string> {
  const resumo = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verificador)));
  return btoa(String.fromCharCode(...resumo)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export interface KeycloakFalso {
  fetch: typeof fetch;
  emitirCodigo(desafioPkce: string): string;
  pedidosDeToken: URLSearchParams[];
  proximoToken: OpcoesToken;
  renovacaoFalha: boolean;
  refreshToken: string;
}

export function criarKeycloakFalso(clientId = 'ticket-show-cliente'): KeycloakFalso {
  const codigos = new Map<string, string>();
  const estado: KeycloakFalso = {
    pedidosDeToken: [],
    proximoToken: {},
    renovacaoFalha: false,
    refreshToken: 'refresh-1',
    emitirCodigo(desafioPkce) {
      const codigo = `codigo-${String(codigos.size + 1)}`;
      codigos.set(codigo, desafioPkce);
      return codigo;
    },
    fetch: async (entrada, init) => {
      const url = String(entrada instanceof Request ? entrada.url : entrada);
      if (url === `${AUTORIDADE}/.well-known/openid-configuration`) {
        return Response.json({
          issuer: AUTORIDADE,
          authorization_endpoint: `${AUTORIDADE}/protocol/openid-connect/auth`,
          token_endpoint: `${AUTORIDADE}/protocol/openid-connect/token`,
          end_session_endpoint: `${AUTORIDADE}/protocol/openid-connect/logout`,
          jwks_uri: `${AUTORIDADE}/protocol/openid-connect/certs`,
        });
      }
      if (url === `${AUTORIDADE}/protocol/openid-connect/token`) {
        const corpo = new URLSearchParams(String(init?.body ?? ''));
        estado.pedidosDeToken.push(corpo);
        if (corpo.get('client_id') !== clientId) {
          return Response.json({ error: 'invalid_client' }, { status: 401 });
        }
        if (corpo.get('grant_type') === 'authorization_code') {
          const esperado = codigos.get(corpo.get('code') ?? '');
          codigos.delete(corpo.get('code') ?? '');
          if (!esperado || esperado !== (await desafio(corpo.get('code_verifier') ?? ''))) {
            return Response.json({ error: 'invalid_grant' }, { status: 400 });
          }
        }
        if (corpo.get('grant_type') === 'refresh_token' && (estado.renovacaoFalha || corpo.get('refresh_token') !== estado.refreshToken)) {
          return Response.json({ error: 'invalid_grant' }, { status: 400 });
        }
        estado.refreshToken = `refresh-${String(estado.pedidosDeToken.length + 1)}`;
        return Response.json({
          access_token: accessToken(estado.proximoToken),
          refresh_token: estado.refreshToken,
          id_token: idToken(estado.proximoToken.sub, clientId),
          token_type: 'Bearer',
          expires_in: estado.proximoToken.validadeSegundos ?? 300,
          refresh_expires_in: 1800,
          scope: 'openid',
        });
      }
      return new Response('não encontrado', { status: 404 });
    },
  };
  return estado;
}
