import { expiracaoDoToken, usuarioDoToken } from '../logica/claims';
import { validarRetorno } from '../logica/retorno';
import type { RespostaSessao, Usuario } from '../tipos';
import { aleatorioBase64Url, criarCofre, desafioPkce } from './cofre';
import { apagarCookie, apagarPedacos, cookiesEmPedacos, juntarPedacos, lerCookies, montarCookie } from './cookies';

export interface ConfigServidor {
  autoridade: string;
  clientId: string;
  origem: string;
  segredo: string;
  dominiosPermitidos?: readonly string[];
  caminhoCallback?: string;
  caminhoErro?: string;
  cookieSeguro?: boolean;
  fetch?: typeof fetch;
}

interface Descoberta {
  authorization_endpoint: string;
  token_endpoint: string;
  end_session_endpoint: string;
}

interface RespostaToken {
  access_token: string;
  refresh_token?: string;
  id_token?: string;
  refresh_expires_in?: number;
}

interface PedidoDeLogin {
  estado: string;
  verificador: string;
  retorno: string;
}

interface SessaoSelada {
  accessToken: string;
  refreshToken: string | null;
  idToken: string | null;
  validadeSegundos: number;
}

export interface SessaoDoServidor {
  usuario: Usuario;
  accessToken: string;
  expirado: boolean;
}

export interface AuthServidor {
  entrar(pedido: Request): Promise<Response>;
  callback(pedido: Request): Promise<Response>;
  sessao(pedido: Request): Promise<Response>;
  sair(pedido: Request): Promise<Response>;
  lerSessao(cabecalhoCookie: string | null): Promise<SessaoDoServidor | null>;
}

const COOKIE_LOGIN = 'ts_login';
const COOKIE_SESSAO = 'ts_sessao';
const VALIDADE_DO_LOGIN_SEGUNDOS = 600;
const VALIDADE_PADRAO_SEGUNDOS = 1800;
const MARGEM_DE_RENOVACAO_MS = 60_000;

function redirecionar(destino: string, cookies: readonly string[] = [], status = 302): Response {
  const cabecalhos = new Headers({ location: destino, 'cache-control': 'no-store' });
  for (const cookie of cookies) {
    cabecalhos.append('set-cookie', cookie);
  }
  return new Response(null, { status, headers: cabecalhos });
}

function responderJson(status: number, corpo: unknown, cookies: readonly string[] = []): Response {
  const cabecalhos = new Headers({ 'content-type': 'application/json', 'cache-control': 'no-store' });
  for (const cookie of cookies) {
    cabecalhos.append('set-cookie', cookie);
  }
  return new Response(JSON.stringify(corpo), { status, headers: cabecalhos });
}

export function criarAuthServidor(config: ConfigServidor): AuthServidor {
  const buscar = config.fetch ?? ((...argumentos: Parameters<typeof fetch>) => fetch(...argumentos));
  const cofre = criarCofre(config.segredo);
  const seguro = config.cookieSeguro ?? config.origem.startsWith('https://');
  const redirectUri = `${config.origem}${config.caminhoCallback ?? '/auth/callback'}`;
  const caminhoErro = config.caminhoErro ?? '/?erro_login=1';
  const opcoesRetorno = { origem: config.origem, permitidos: config.dominiosPermitidos ?? [] };
  let descoberta: Promise<Descoberta> | null = null;

  function descobrir(): Promise<Descoberta> {
    descoberta ??= buscar(`${config.autoridade}/.well-known/openid-configuration`).then(async (resposta) => {
      if (!resposta.ok) {
        descoberta = null;
        throw new Error(`Keycloak indisponível (${String(resposta.status)}).`);
      }
      return (await resposta.json()) as Descoberta;
    });
    return descoberta;
  }

  async function pedirToken(parametros: Record<string, string>): Promise<RespostaToken | null> {
    const { token_endpoint } = await descobrir();
    const resposta = await buscar(token_endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: config.clientId, ...parametros }),
    });
    if (!resposta.ok) {
      return null;
    }
    return (await resposta.json()) as RespostaToken;
  }

  function selada(token: RespostaToken, anterior: SessaoSelada | null): SessaoSelada {
    return {
      accessToken: token.access_token,
      refreshToken: token.refresh_token ?? anterior?.refreshToken ?? null,
      idToken: token.id_token ?? anterior?.idToken ?? null,
      validadeSegundos: token.refresh_expires_in ?? VALIDADE_PADRAO_SEGUNDOS,
    };
  }

  async function cookiesDaSessao(sessao: SessaoSelada): Promise<string[]> {
    const valor = await cofre.selar(COOKIE_SESSAO, sessao);
    return cookiesEmPedacos(COOKIE_SESSAO, valor, { seguro, maxAgeSegundos: sessao.validadeSegundos });
  }

  async function abrirSessao(cabecalhoCookie: string | null): Promise<SessaoSelada | null> {
    const valor = juntarPedacos(lerCookies(cabecalhoCookie), COOKIE_SESSAO);
    if (!valor) {
      return null;
    }
    return cofre.abrir<SessaoSelada>(COOKIE_SESSAO, valor);
  }

  async function renovar(sessao: SessaoSelada): Promise<SessaoSelada | null> {
    if (!sessao.refreshToken) {
      return null;
    }
    const token = await pedirToken({ grant_type: 'refresh_token', refresh_token: sessao.refreshToken });
    if (!token) {
      return null;
    }
    return selada(token, sessao);
  }

  return {
    async entrar(pedido) {
      const url = new URL(pedido.url);
      const login: PedidoDeLogin = {
        estado: aleatorioBase64Url(24),
        verificador: aleatorioBase64Url(48),
        retorno: validarRetorno(url.searchParams.get('returnTo'), opcoesRetorno),
      };
      const { authorization_endpoint } = await descobrir();
      const destino = new URL(authorization_endpoint);
      destino.search = new URLSearchParams({
        client_id: config.clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid',
        state: login.estado,
        code_challenge: await desafioPkce(login.verificador),
        code_challenge_method: 'S256',
      }).toString();
      if (url.searchParams.get('acao') === 'cadastro') {
        destino.searchParams.set('prompt', 'create');
      }
      const cookie = montarCookie(COOKIE_LOGIN, await cofre.selar(COOKIE_LOGIN, login), {
        seguro,
        maxAgeSegundos: VALIDADE_DO_LOGIN_SEGUNDOS,
      });
      return redirecionar(destino.toString(), [cookie]);
    },

    async callback(pedido) {
      const url = new URL(pedido.url);
      const cookies = lerCookies(pedido.headers.get('cookie'));
      const selado = cookies.get(COOKIE_LOGIN);
      const login = selado ? await cofre.abrir<PedidoDeLogin>(COOKIE_LOGIN, selado) : null;
      const limparLogin = apagarCookie(COOKIE_LOGIN, seguro);
      const codigo = url.searchParams.get('code');
      if (!login || !codigo || url.searchParams.get('state') !== login.estado) {
        return redirecionar(caminhoErro, [limparLogin]);
      }
      const token = await pedirToken({
        grant_type: 'authorization_code',
        code: codigo,
        redirect_uri: redirectUri,
        code_verifier: login.verificador,
      });
      if (!token) {
        return redirecionar(caminhoErro, [limparLogin]);
      }
      return redirecionar(login.retorno, [limparLogin, ...(await cookiesDaSessao(selada(token, null)))]);
    },

    async sessao(pedido) {
      const atual = await abrirSessao(pedido.headers.get('cookie'));
      const naoAutenticado = { code: 'AUTH_NAO_AUTENTICADO', title: 'Faça login para continuar.' };
      if (!atual) {
        return responderJson(401, naoAutenticado, apagarPedacos(COOKIE_SESSAO, seguro));
      }
      let sessao = atual;
      let cookies: string[] = [];
      if (expiracaoDoToken(atual.accessToken) - Date.now() < MARGEM_DE_RENOVACAO_MS) {
        const renovada = await renovar(atual);
        if (!renovada) {
          return responderJson(401, naoAutenticado, apagarPedacos(COOKIE_SESSAO, seguro));
        }
        sessao = renovada;
        cookies = await cookiesDaSessao(renovada);
      }
      const corpo: RespostaSessao = {
        usuario: usuarioDoToken(sessao.accessToken),
        accessToken: sessao.accessToken,
        expiraEmSegundos: Math.max(0, Math.floor((expiracaoDoToken(sessao.accessToken) - Date.now()) / 1000)),
      };
      return responderJson(200, corpo, cookies);
    },

    async sair(pedido) {
      const sessao = await abrirSessao(pedido.headers.get('cookie'));
      const limpar = apagarPedacos(COOKIE_SESSAO, seguro);
      if (!sessao) {
        return redirecionar('/', limpar, 303);
      }
      const { end_session_endpoint } = await descobrir();
      const destino = new URL(end_session_endpoint);
      destino.searchParams.set('client_id', config.clientId);
      destino.searchParams.set('post_logout_redirect_uri', `${config.origem}/`);
      if (sessao.idToken) {
        destino.searchParams.set('id_token_hint', sessao.idToken);
      }
      return redirecionar(destino.toString(), limpar, 303);
    },

    async lerSessao(cabecalhoCookie) {
      const sessao = await abrirSessao(cabecalhoCookie);
      if (!sessao) {
        return null;
      }
      return {
        usuario: usuarioDoToken(sessao.accessToken),
        accessToken: sessao.accessToken,
        expirado: expiracaoDoToken(sessao.accessToken) <= Date.now(),
      };
    },
  };
}
