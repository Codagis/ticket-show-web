export type TipoSecao = 'text' | 'sched' | 'lineup' | 'faq' | 'info';

export type SecaoEvento = {
  id: number | string;
  type: TipoSecao;
  title: string;
  on: boolean;
  text?: string;
  rows?: [string, string][];
  picks?: string[];
};

export function linhas(secao: SecaoEvento): [string, string][] {
  return (secao.rows ?? []).filter((linha) => linha[0].trim());
}

export function secaoTemConteudo(secao: SecaoEvento): boolean {
  if (secao.type === 'text') {
    return Boolean((secao.text ?? '').trim());
  }
  if (secao.type === 'info') {
    return (secao.picks ?? []).length > 0;
  }
  return linhas(secao).length > 0;
}

export function useEventSections(sections: SecaoEvento[]) {
  return { visiveis: sections.filter((secao) => secao.on && secaoTemConteudo(secao)) };
}
