export interface OpcoesRetorno {
  origem: string;
  permitidos?: readonly string[];
}

const PADRAO = '/';

function lerUrl(valor: string, base?: string): URL | null {
  try {
    return new URL(valor, base);
  } catch {
    return null;
  }
}

export function validarRetorno(valor: string | null | undefined, opcoes: OpcoesRetorno): string {
  const origem = lerUrl(opcoes.origem);
  if (!valor || !origem) {
    return PADRAO;
  }
  if (valor.startsWith('/')) {
    const relativa = lerUrl(valor, origem.origin);
    if (relativa?.origin === origem.origin && !/^\/[/\\]/.test(valor)) {
      return `${relativa.pathname}${relativa.search}${relativa.hash}`;
    }
    return PADRAO;
  }
  const absoluta = lerUrl(valor);
  const permitidos = [origem.origin, ...(opcoes.permitidos ?? []).map((item) => lerUrl(item)?.origin)];
  if (absoluta && ['http:', 'https:'].includes(absoluta.protocol) && permitidos.includes(absoluta.origin)) {
    return absoluta.href;
  }
  return PADRAO;
}

export function caminhoAtual(): string {
  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}
