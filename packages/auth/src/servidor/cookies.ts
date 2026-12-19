export interface OpcoesCookie {
  seguro: boolean;
  maxAgeSegundos: number;
}

export const TAMANHO_DO_PEDACO = 3800;
export const MAXIMO_DE_PEDACOS = 4;

export function lerCookies(cabecalho: string | null): Map<string, string> {
  const cookies = new Map<string, string>();
  for (const parte of (cabecalho ?? '').split(';')) {
    const separador = parte.indexOf('=');
    if (separador > 0) {
      cookies.set(parte.slice(0, separador).trim(), parte.slice(separador + 1).trim());
    }
  }
  return cookies;
}

export function montarCookie(nome: string, valor: string, opcoes: OpcoesCookie): string {
  const partes = [`${nome}=${valor}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${String(opcoes.maxAgeSegundos)}`];
  if (opcoes.seguro) {
    partes.push('Secure');
  }
  return partes.join('; ');
}

export function apagarCookie(nome: string, seguro: boolean): string {
  return montarCookie(nome, '', { seguro, maxAgeSegundos: 0 });
}

export function cookiesEmPedacos(nome: string, valor: string, opcoes: OpcoesCookie): string[] {
  const pedacos: string[] = [];
  for (let inicio = 0; inicio < valor.length; inicio += TAMANHO_DO_PEDACO) {
    pedacos.push(valor.slice(inicio, inicio + TAMANHO_DO_PEDACO));
  }
  if (pedacos.length > MAXIMO_DE_PEDACOS) {
    throw new Error('Sessão grande demais para caber nos cookies.');
  }
  const cabecalhos = pedacos.map((pedaco, indice) => montarCookie(`${nome}.${String(indice)}`, pedaco, opcoes));
  for (let indice = pedacos.length; indice < MAXIMO_DE_PEDACOS; indice += 1) {
    cabecalhos.push(apagarCookie(`${nome}.${String(indice)}`, opcoes.seguro));
  }
  return cabecalhos;
}

export function juntarPedacos(cookies: Map<string, string>, nome: string): string | null {
  let valor = '';
  for (let indice = 0; indice < MAXIMO_DE_PEDACOS; indice += 1) {
    const pedaco = cookies.get(`${nome}.${String(indice)}`);
    if (!pedaco) {
      break;
    }
    valor += pedaco;
  }
  return valor || null;
}

export function apagarPedacos(nome: string, seguro: boolean): string[] {
  return Array.from({ length: MAXIMO_DE_PEDACOS }, (_, indice) => apagarCookie(`${nome}.${String(indice)}`, seguro));
}
