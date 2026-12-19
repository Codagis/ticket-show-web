import type { INavigator, IWindow, NavigateParams } from 'oidc-client-ts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { criarAdaptadorSpa } from '../../adaptadores/spa';
import { AUTORIDADE, criarKeycloakFalso, type KeycloakFalso } from '../apoio/keycloakFalso';

const CLIENT_ID = 'ticket-show-organizador';

class NavegadorFalso implements INavigator {
  ultimo: NavigateParams | null = null;
  responder: ((params: NavigateParams) => string) | null = null;

  prepare(): Promise<IWindow> {
    return Promise.resolve({
      navigate: (params) => {
        this.ultimo = params;
        if (!this.responder) {
          return new Promise(() => undefined);
        }
        return Promise.resolve({ url: this.responder(params) });
      },
      close: () => undefined,
    });
  }

  callback(): Promise<void> {
    return Promise.resolve();
  }
}

async function navegacaoPedida(navegador: NavegadorFalso, acao: () => Promise<void>): Promise<NavigateParams> {
  navegador.ultimo = null;
  void acao();
  await vi.waitFor(() => {
    expect(navegador.ultimo).not.toBeNull();
  });
  return navegador.ultimo ?? { url: '' };
}

function parametrosDe(url: string): URLSearchParams {
  return new URL(url).searchParams;
}

function todoArmazenamento(): string {
  const valores: string[] = [];
  for (const armazenamento of [window.localStorage, window.sessionStorage]) {
    for (let indice = 0; indice < armazenamento.length; indice += 1) {
      const chave = armazenamento.key(indice) ?? '';
      valores.push(chave, armazenamento.getItem(chave) ?? '');
    }
  }
  return valores.join('\n');
}

describe('adaptador das SPAs (organizador e admin)', () => {
  let keycloak: KeycloakFalso;
  let redirecionamento: NavegadorFalso;
  let iframe: NavegadorFalso;

  function novoAdaptador() {
    return criarAdaptadorSpa({ autoridade: AUTORIDADE, clientId: CLIENT_ID }, { redirecionamento, iframe });
  }

  function sessaoNoKeycloak(params: NavigateParams): string {
    const desafio = parametrosDe(params.url).get('code_challenge') ?? '';
    return `${window.location.origin}/auth/silencioso?code=${keycloak.emitirCodigo(desafio)}&state=${params.state ?? ''}`;
  }

  async function entrarComo(retorno: string) {
    const adaptador = novoAdaptador();
    const pedido = await navegacaoPedida(redirecionamento, () => adaptador.entrar(retorno));
    const desafio = parametrosDe(pedido.url).get('code_challenge') ?? '';
    window.history.replaceState(null, '', `/auth/callback?code=${keycloak.emitirCodigo(desafio)}&state=${pedido.state ?? ''}`);
    expect(await adaptador.iniciar()).toBe(true);
    return adaptador;
  }

  beforeEach(() => {
    keycloak = criarKeycloakFalso(CLIENT_ID);
    redirecionamento = new NavegadorFalso();
    iframe = new NavegadorFalso();
    vi.stubGlobal('fetch', keycloak.fetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('pede Authorization Code com PKCE S256 ao entrar', async () => {
    const adaptador = novoAdaptador();
    const params = parametrosDe((await navegacaoPedida(redirecionamento, () => adaptador.entrar('/eventos'))).url);

    expect(params.get('client_id')).toBe(CLIENT_ID);
    expect(params.get('response_type')).toBe('code');
    expect(params.get('code_challenge_method')).toBe('S256');
    expect(params.get('redirect_uri')).toBe(`${window.location.origin}/auth/callback`);
  });

  it('volta ao retorno pedido depois do callback, com os papéis do token', async () => {
    const adaptador = await entrarComo('/eventos?aba=rascunhos');

    expect(window.location.pathname + window.location.search).toBe('/eventos?aba=rascunhos');
    expect(await adaptador.carregar()).toMatchObject({ email: 'org@demo.com', papeis: ['participante', 'organizador'] });
    expect(await adaptador.token()).toMatch(/^ey/);
  });

  it('nunca grava token no localStorage nem no sessionStorage', async () => {
    const adaptador = await entrarComo('/');
    const token = (await adaptador.token()) ?? 'sem-token';

    expect(window.localStorage.length).toBe(0);
    expect(todoArmazenamento()).not.toContain(token);
    expect(todoArmazenamento()).not.toContain(keycloak.refreshToken);
  });

  it('ao recarregar a página recupera a sessão pelo login silencioso do Keycloak, sem armazenamento', async () => {
    await entrarComo('/');
    iframe.responder = sessaoNoKeycloak;

    const depoisDoRecarregar = novoAdaptador();
    expect(await depoisDoRecarregar.iniciar()).toBe(true);
    const usuario = await depoisDoRecarregar.carregar();

    expect(parametrosDe(iframe.ultimo?.url ?? '').get('prompt')).toBe('none');
    expect(usuario?.email).toBe('org@demo.com');
  });

  it('fica anônimo quando o Keycloak não tem sessão', async () => {
    iframe.responder = (params) => `${window.location.origin}/auth/silencioso?error=login_required&state=${params.state ?? ''}`;

    expect(await novoAdaptador().carregar()).toBeNull();
  });

  it('marca erro quando o callback volta com erro', async () => {
    const adaptador = novoAdaptador();
    const pedido = await navegacaoPedida(redirecionamento, () => adaptador.entrar('/'));
    window.history.replaceState(null, '', `/auth/callback?error=access_denied&state=${pedido.state ?? ''}`);

    await adaptador.iniciar();

    expect(window.location.pathname).toBe('/');
    await expect(adaptador.carregar()).rejects.toThrow();
  });

  it('descarta retorno para outro domínio', async () => {
    await entrarComo('https://golpe.com/pagar');
    expect(window.location.href).toBe(`${window.location.origin}/`);
  });

  it('no iframe silencioso só entrega a resposta e não monta o app', async () => {
    window.history.replaceState(null, '', '/auth/silencioso?code=x&state=y');
    expect(await novoAdaptador().iniciar()).toBe(false);
  });

  it('sai pelo end_session do Keycloak com id_token_hint', async () => {
    const adaptador = await entrarComo('/');
    const pedido = await navegacaoPedida(redirecionamento, () => adaptador.sair());
    const params = parametrosDe(pedido.url);

    expect(pedido.url).toContain('/protocol/openid-connect/logout');
    expect(params.get('id_token_hint')).toBeTruthy();
    expect(params.get('post_logout_redirect_uri')).toBe(`${window.location.origin}/`);
  });
});
