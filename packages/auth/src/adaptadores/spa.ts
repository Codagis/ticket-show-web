import { InMemoryWebStorage, UserManager, WebStorageStateStore, type INavigator, type User } from 'oidc-client-ts';

import { usuarioDoToken } from '../logica/claims';
import { caminhoAtual, validarRetorno } from '../logica/retorno';
import type { AdaptadorAuth, Usuario } from '../tipos';

export interface ConfigSpa {
  autoridade: string;
  clientId: string;
  origem?: string;
  caminhoCallback?: string;
  caminhoSilencioso?: string;
  dominiosPermitidos?: readonly string[];
}

export interface NavegadoresSpa {
  redirecionamento?: INavigator;
  iframe?: INavigator;
}

export interface AdaptadorSpa extends AdaptadorAuth {
  iniciar(): Promise<boolean>;
}

interface EstadoDoLogin {
  retorno: string;
}

function retornoDo(usuario: User): string {
  const estado = usuario.state as Partial<EstadoDoLogin> | undefined;
  return estado?.retorno ?? '/';
}

function usuarioDe(usuario: User | null): Usuario | null {
  if (!usuario || usuario.expired) {
    return null;
  }
  return usuarioDoToken(usuario.access_token);
}

export function criarAdaptadorSpa(config: ConfigSpa, navegadores: NavegadoresSpa = {}): AdaptadorSpa {
  const origem = config.origem ?? window.location.origin;
  const caminhoCallback = config.caminhoCallback ?? '/auth/callback';
  const caminhoSilencioso = config.caminhoSilencioso ?? '/auth/silencioso';
  const gerenciador = new UserManager(
    {
      authority: config.autoridade,
      client_id: config.clientId,
      redirect_uri: `${origem}${caminhoCallback}`,
      silent_redirect_uri: `${origem}${caminhoSilencioso}`,
      post_logout_redirect_uri: `${origem}/`,
      response_type: 'code',
      scope: 'openid',
      userStore: new WebStorageStateStore({ store: new InMemoryWebStorage() }),
      stateStore: new WebStorageStateStore({ store: window.sessionStorage }),
      automaticSilentRenew: true,
      monitorSession: false,
      loadUserInfo: false,
    },
    navegadores.redirecionamento,
    undefined,
    navegadores.iframe,
  );
  let erroDoCallback: unknown = null;
  let carregamento: Promise<Usuario | null> | null = null;

  async function processarCallback(): Promise<void> {
    try {
      const usuario = await gerenciador.signinCallback();
      const destino = validarRetorno(usuario ? retornoDo(usuario) : '/', {
        origem,
        permitidos: config.dominiosPermitidos ?? [],
      });
      if (destino.startsWith('/')) {
        window.history.replaceState(null, '', destino);
        return;
      }
      window.location.assign(destino);
    } catch (erro) {
      erroDoCallback = erro;
      window.history.replaceState(null, '', '/');
    }
  }

  async function carregarUmaVez(): Promise<Usuario | null> {
    if (erroDoCallback) {
      throw erroDoCallback;
    }
    const atual = usuarioDe(await gerenciador.getUser());
    if (atual) {
      return atual;
    }
    try {
      return usuarioDe(await gerenciador.signinSilent());
    } catch {
      return null;
    }
  }

  return {
    async iniciar() {
      if (window.location.pathname === caminhoSilencioso) {
        await gerenciador.signinSilentCallback();
        return false;
      }
      if (window.location.pathname === caminhoCallback) {
        await processarCallback();
      }
      return true;
    },
    carregar() {
      carregamento ??= carregarUmaVez();
      return carregamento;
    },
    async entrar(retorno) {
      const estado: EstadoDoLogin = { retorno: retorno ?? caminhoAtual() };
      await gerenciador.signinRedirect({ state: estado });
    },
    async sair() {
      await gerenciador.signoutRedirect();
    },
    async token() {
      const usuario = await gerenciador.getUser();
      if (usuario && !usuario.expired) {
        return usuario.access_token;
      }
      try {
        return (await gerenciador.signinSilent())?.access_token;
      } catch {
        return undefined;
      }
    },
    observar(aoMudar) {
      const aoCarregar = (usuario: User) => {
        aoMudar(usuarioDe(usuario));
      };
      const aoPerder = () => {
        aoMudar(null);
      };
      gerenciador.events.addUserLoaded(aoCarregar);
      gerenciador.events.addUserUnloaded(aoPerder);
      gerenciador.events.addSilentRenewError(aoPerder);
      gerenciador.events.addUserSignedOut(aoPerder);
      return () => {
        gerenciador.events.removeUserLoaded(aoCarregar);
        gerenciador.events.removeUserUnloaded(aoPerder);
        gerenciador.events.removeSilentRenewError(aoPerder);
        gerenciador.events.removeUserSignedOut(aoPerder);
      };
    },
  };
}
