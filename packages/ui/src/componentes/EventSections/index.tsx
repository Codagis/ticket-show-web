import { linhas, useEventSections, type SecaoEvento } from './container';
import './style.css';

/** Seções da página do evento como o participante vê: texto, programação, atrações, perguntas e itens. */
export function EventSections({ sections }: { sections: SecaoEvento[] }) {
  const { visiveis } = useEventSections(sections);
  return (
    <>
      {visiveis.map((secao) => (
        <section key={secao.id} className="ts-secao">
          <h2 className="ts-secao__titulo">{secao.title || 'Sem título'}</h2>
          {secao.type === 'text' && <p className="ts-secao__texto">{secao.text}</p>}
          {secao.type === 'sched' && (
            <dl className="ts-secao__programacao">
              {linhas(secao).map(([hora, oQue], i) => (
                <div key={i} className="ts-secao__horario">
                  <dt>{hora}</dt>
                  <dd>{oQue}</dd>
                </div>
              ))}
            </dl>
          )}
          {secao.type === 'lineup' && (
            <ul className="ts-secao__atracoes">
              {linhas(secao).map(([nome, descricao], i) => (
                <li key={i} className="ts-secao__atracao">
                  <strong>{nome}</strong>
                  <span>{descricao}</span>
                </li>
              ))}
            </ul>
          )}
          {secao.type === 'faq' && (
            <div className="ts-secao__perguntas">
              {linhas(secao).map(([pergunta, resposta], i) => (
                <details key={i} className="ts-secao__pergunta">
                  <summary>{pergunta}</summary>
                  <p>{resposta}</p>
                </details>
              ))}
            </div>
          )}
          {secao.type === 'info' && (
            <ul className="ts-secao__itens">
              {(secao.picks ?? []).map((item) => (
                <li key={item} className="ts-secao__item">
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
