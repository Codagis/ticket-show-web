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

const linhas = (secao: SecaoEvento) => (secao.rows ?? []).filter((linha) => linha[0].trim());

export function secaoTemConteudo(secao: SecaoEvento): boolean {
  if (secao.type === 'text') {
    return Boolean((secao.text ?? '').trim());
  }
  if (secao.type === 'info') {
    return (secao.picks ?? []).length > 0;
  }
  return linhas(secao).length > 0;
}

/** Seções da página do evento como o participante vê: texto, programação, atrações, perguntas e itens. */
export function EventSections({ sections }: { sections: SecaoEvento[] }) {
  return (
    <>
      {sections
        .filter((secao) => secao.on && secaoTemConteudo(secao))
        .map((secao) => (
          <section key={secao.id} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-[22px]">
            <h2 className="m-0 font-display text-[19px] font-bold">{secao.title || 'Sem título'}</h2>
            {secao.type === 'text' && <p className="m-0 text-[15px] leading-relaxed whitespace-pre-line">{secao.text}</p>}
            {secao.type === 'sched' && (
              <dl className="m-0 flex flex-col">
                {linhas(secao).map(([hora, oQue], i) => (
                  <div key={i} className="grid grid-cols-[80px_1fr] gap-3 border-b border-soft py-2 text-[15px]">
                    <dt className="font-bold">{hora}</dt>
                    <dd className="m-0">{oQue}</dd>
                  </div>
                ))}
              </dl>
            )}
            {secao.type === 'lineup' && (
              <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2.5 p-0">
                {linhas(secao).map(([nome, descricao], i) => (
                  <li key={i} className="flex flex-col gap-1 rounded-xl border border-line p-3">
                    <strong>{nome}</strong>
                    <span className="text-sm text-muted">{descricao}</span>
                  </li>
                ))}
              </ul>
            )}
            {secao.type === 'faq' && (
              <div className="flex flex-col gap-1.5">
                {linhas(secao).map(([pergunta, resposta], i) => (
                  <details key={i} className="rounded-input border border-line px-3 py-2.5">
                    <summary className="cursor-pointer font-semibold">{pergunta}</summary>
                    <p className="mt-2 mb-0 leading-relaxed text-ink-soft">{resposta}</p>
                  </details>
                ))}
              </div>
            )}
            {secao.type === 'info' && (
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {(secao.picks ?? []).map((item) => (
                  <li key={item} className="inline-flex h-[30px] items-center rounded-full bg-soft px-3 text-[13px] font-semibold text-ink-soft">
                    ✓ {item}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
    </>
  );
}
