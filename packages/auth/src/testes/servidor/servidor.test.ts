import { beforeEach, describe, expect, it } from 'vitest';

import { criarAuthServidor, type AuthServidor } from '../../servidor';
import { AUTORIDADE, criarKeycloakFalso, type KeycloakFalso } from '../apoio/keycloakFalso';

const ORIGEM = 'http://localhost:3000';
const SEGREDO = 'segredo-de-teste-com-mais-de-32-caracteres';

function novoServidor(keycloak: KeycloakFalso, segredo = SEGREDO): AuthServidor {
  return criarAuthServidor({
    autoridade: AUTORIDADE,
    clientId: 'ticket-show-cliente',
    origem: ORIGEM,
    segredo,
    dominiosPermitidos: ['http://localhost:3001'],
    fetch: keycloak.fetch,
  });
}

function cookiesDe(resposta: Response): string[] {
  return resposta.headers.getSetCookie();
}

function cabecalhoCookie(cookies: string[]): string {
  return cookies
    .map((cookie) => cookie.split(';')[0] ?? '')
    .filter((par) => !par.endsWith('='))
    .join('; ');
}

async function fazerLogin(servidor: AuthServidor, keycloak: KeycloakFalso, returnTo = '/meus-ingressos') {
  const entrada = await servidor.entrar(new Request(`${ORIGEM}/auth/entrar?returnTo=${encodeURIComponent(returnTo)}`));
  const autorizacao = new URL(entrada.headers.get('location') ?? '');
  const codigo = keycloak.emitirCodigo(autorizacao.searchParams.get('code_challenge') ?? '');
  const retorno = await servidor.callback(
    new Request(`${ORIGEM}/auth/callback?code=${codigo}&state=${autorizacao.searchParams.get('state') ?? ''}`, {
      headers: { cookie: cabecalhoCookie(cookiesDe(entrada)) },
    }),
  );
  return { entrada, autorizacao, retorno, cookie: cabecalhoCookie(cookiesDe(retorno)) };
}

describe('auth no servidor do cliente (BFF)', () => {
  let keycloak: KeycloakFalso;
  let servidor: AuthServidor;

  beforeEach(() => {
    keycloak = criarKeycloakFalso();
    servidor = novoServidor(keycloak);
  });

  it('redireciona ao Keycloak com Authorization Code + PKCE S256 e guarda o pedido num cookie httpOnly', async () => {
    const { entrada, autorizacao } = await fazerLogin(servidor, keycloak);

    expect(entrada.status).toBe(302);
    expect(autorizacao.origin + autorizacao.pathname).toBe(`${AUTORIDADE}/protocol/openid-connect/auth`);
    expect(autorizacao.searchParams.get('response_type')).toBe('code');
    expect(autorizacao.searchParams.get('code_challenge_method')).toBe('S256');
    expect(autorizacao.searchParams.get('redirect_uri')).toBe(`${ORIGEM}/auth/callback`);
    expect(cookiesDe(entrada)[0]).toMatch(/^ts_login=.+; Path=\/; HttpOnly; SameSite=Lax; Max-Age=600$/);
  });

  it('troca o código no servidor com o verificador PKCE e cria a sessão em cookie httpOnly', async () => {
    const { retorno, cookie } = await fazerLogin(servidor, keycloak);

    expect(retorno.status).toBe(302);
    expect(retorno.headers.get('location')).toBe('/meus-ingressos');
    expect(keycloak.pedidosDeToken[0]?.get('code_verifier')).toBeTruthy();
    const sessao = cookiesDe(retorno).filter((linha) => linha.startsWith('ts_sessao.0='));
    expect(sessao[0]).toContain('HttpOnly');
    expect(sessao[0]).toContain('Max-Age=1800');
    expect(cookie).not.toContain('eyJ');
  });

  it('mantém a sessão ao recarregar: outro processo com o mesmo segredo lê o cookie', async () => {
    const { cookie } = await fazerLogin(servidor, keycloak);

    const depoisDoRecarregar = novoServidor(keycloak);
    const resposta = await depoisDoRecarregar.sessao(new Request(`${ORIGEM}/auth/sessao`, { headers: { cookie } }));
    const corpo = (await resposta.json()) as { usuario: { papeis: string[]; email: string }; expiraEmSegundos: number };

    expect(resposta.status).toBe(200);
    expect(resposta.headers.get('cache-control')).toBe('no-store');
    expect(corpo.usuario.email).toBe('org@demo.com');
    expect(corpo.usuario.papeis).toEqual(['participante', 'organizador']);
    expect(corpo.expiraEmSegundos).toBeGreaterThan(250);
    expect((await depoisDoRecarregar.lerSessao(cookie))?.usuario.nome).toBe('Marina Duarte');
  });

  it('renova o token perto de expirar e grava o cookie novo', async () => {
    keycloak.proximoToken = { validadeSegundos: 30 };
    const { cookie } = await fazerLogin(servidor, keycloak);
    keycloak.proximoToken = { validadeSegundos: 300 };

    const resposta = await servidor.sessao(new Request(`${ORIGEM}/auth/sessao`, { headers: { cookie } }));

    expect(resposta.status).toBe(200);
    expect(keycloak.pedidosDeToken.at(-1)?.get('grant_type')).toBe('refresh_token');
    expect(cookiesDe(resposta).some((linha) => linha.startsWith('ts_sessao.0=') && !linha.includes('Max-Age=0'))).toBe(true);
  });

  it('responde 401 e apaga o cookie quando a renovação falha (sessão encerrada no Keycloak)', async () => {
    keycloak.proximoToken = { validadeSegundos: 10 };
    const { cookie } = await fazerLogin(servidor, keycloak);
    keycloak.renovacaoFalha = true;

    const resposta = await servidor.sessao(new Request(`${ORIGEM}/auth/sessao`, { headers: { cookie } }));

    expect(resposta.status).toBe(401);
    expect(await resposta.json()).toMatchObject({ code: 'AUTH_NAO_AUTENTICADO' });
    expect(cookiesDe(resposta).every((linha) => linha.includes('Max-Age=0'))).toBe(true);
  });

  it('recusa cookie adulterado, de outro segredo ou ausente', async () => {
    const { cookie } = await fazerLogin(servidor, keycloak);
    const adulterado = cookie.replace(/ts_sessao\.0=(.)/, (_, letra: string) => `ts_sessao.0=${letra === 'A' ? 'B' : 'A'}`);

    for (const tentativa of [adulterado, '']) {
      const resposta = await servidor.sessao(new Request(`${ORIGEM}/auth/sessao`, { headers: { cookie: tentativa } }));
      expect(resposta.status).toBe(401);
    }
    const outroSegredo = novoServidor(keycloak, 'outro-segredo-tambem-com-mais-de-32-letras');
    expect((await outroSegredo.sessao(new Request(`${ORIGEM}/auth/sessao`, { headers: { cookie } }))).status).toBe(401);
  });

  it('não cria sessão se o state não confere, se falta o cookie do login ou se o código é recusado', async () => {
    const entrada = await servidor.entrar(new Request(`${ORIGEM}/auth/entrar`));
    const autorizacao = new URL(entrada.headers.get('location') ?? '');
    const cookieLogin = cabecalhoCookie(cookiesDe(entrada));
    const codigo = keycloak.emitirCodigo(autorizacao.searchParams.get('code_challenge') ?? '');

    const casos = [
      new Request(`${ORIGEM}/auth/callback?code=${codigo}&state=outro`, { headers: { cookie: cookieLogin } }),
      new Request(`${ORIGEM}/auth/callback?code=${codigo}&state=${autorizacao.searchParams.get('state') ?? ''}`),
      new Request(`${ORIGEM}/auth/callback?code=inventado&state=${autorizacao.searchParams.get('state') ?? ''}`, {
        headers: { cookie: cookieLogin },
      }),
      new Request(`${ORIGEM}/auth/callback?error=access_denied&state=${autorizacao.searchParams.get('state') ?? ''}`, {
        headers: { cookie: cookieLogin },
      }),
    ];
    for (const caso of casos) {
      const resposta = await servidor.callback(caso);
      expect(resposta.headers.get('location')).toBe('/?erro_login=1');
      expect(cookiesDe(resposta).some((linha) => linha.startsWith('ts_sessao'))).toBe(false);
    }
  });

  it('só volta para caminhos do próprio site ou domínios da lista', async () => {
    const casos: [string, string][] = [
      ['https://golpe.com/pagar', '/'],
      ['//golpe.com', '/'],
      ['http://localhost:3001/eventos', 'http://localhost:3001/eventos'],
      ['/busca?q=rock', '/busca?q=rock'],
    ];
    for (const [returnTo, esperado] of casos) {
      const { retorno } = await fazerLogin(servidor, keycloak, returnTo);
      expect(retorno.headers.get('location')).toBe(esperado);
    }
  });

  it('pede a tela de cadastro com acao=cadastro', async () => {
    const entrada = await servidor.entrar(new Request(`${ORIGEM}/auth/entrar?acao=cadastro`));
    expect(new URL(entrada.headers.get('location') ?? '').searchParams.get('prompt')).toBe('create');
  });

  it('sai em todos os apps: apaga o cookie e chama o end_session com id_token_hint', async () => {
    const { cookie } = await fazerLogin(servidor, keycloak);

    const resposta = await servidor.sair(new Request(`${ORIGEM}/auth/sair`, { method: 'POST', headers: { cookie } }));
    const destino = new URL(resposta.headers.get('location') ?? '');

    expect(resposta.status).toBe(303);
    expect(destino.origin + destino.pathname).toBe(`${AUTORIDADE}/protocol/openid-connect/logout`);
    expect(destino.searchParams.get('id_token_hint')).toBeTruthy();
    expect(destino.searchParams.get('post_logout_redirect_uri')).toBe(`${ORIGEM}/`);
    expect(cookiesDe(resposta).every((linha) => linha.includes('Max-Age=0'))).toBe(true);
  });

  it('divide em pedaços a sessão que não cabe num cookie', async () => {
    keycloak.proximoToken = { extra: { grande: 'x'.repeat(5000) } };
    const { cookie } = await fazerLogin(servidor, keycloak);

    expect(cookie).toContain('ts_sessao.1=');
    expect((await servidor.lerSessao(cookie))?.usuario.email).toBe('org@demo.com');
  });

  it('exige um segredo de pelo menos 32 caracteres', async () => {
    const fraco = novoServidor(keycloak, 'curto');
    await expect(fraco.entrar(new Request(`${ORIGEM}/auth/entrar`))).rejects.toThrow('AUTH_SEGREDO');
  });
});
