import { caminhoAtual } from '../logica/retorno';
import type { AdaptadorAuth, RespostaSessao, Usuario } from '../tipos';

export interface ConfigBff {
  base?: string;
  fetch?: typeof fetch;
}

interface SessaoEmMemoria {
  usuario: Usuario;
  token: string;
  expiraEm: number;
}

const MARGEM_DE_RENOVACAO_MS = 30_000;

export function criarAdaptadorBff(config: ConfigBff = {}): AdaptadorAuth {
  const base = config.base ?? '/auth';
  const buscarNoServidor = config.fetch ?? ((...argumentos: Parameters<typeof fetch>) => fetch(...argumentos));
  let atual: SessaoEmMemoria | null = null;

  async function buscar(): Promise<SessaoEmMemoria | null> {
    const resposta = await buscarNoServidor(`${base}/sessao`, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { accept: 'application/json' },
    });
    if (resposta.status === 401) {
      atual = null;
      return null;
    }
    if (!resposta.ok) {
      throw new Error(`Falha ao ler a sessão (${String(resposta.status)}).`);
    }
    const corpo = (await resposta.json()) as RespostaSessao;
    atual = { usuario: corpo.usuario, token: corpo.accessToken, expiraEm: Date.now() + corpo.expiraEmSegundos * 1000 };
    return atual;
  }

  return {
    async carregar() {
      return (await buscar())?.usuario ?? null;
    },
    async entrar(retorno) {
      window.location.assign(`${base}/entrar?returnTo=${encodeURIComponent(retorno ?? caminhoAtual())}`);
    },
    async sair() {
      atual = null;
      const formulario = document.createElement('form');
      formulario.method = 'post';
      formulario.action = `${base}/sair`;
      document.body.append(formulario);
      formulario.submit();
    },
    async token() {
      if (!atual || atual.expiraEm - Date.now() < MARGEM_DE_RENOVACAO_MS) {
        await buscar();
      }
      return atual?.token;
    },
  };
}
