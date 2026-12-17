import { cx } from '../../logica/cx';
import { usePager } from './container';
import './style.css';

export type PagerProps = {
  page: number;
  pages: number;
  total: number;
  size: number;
  onPage: (page: number) => void;
  label?: string;
  dark?: boolean;
};

/** Paginação: "Mostrando 26–50 de 312" + Anterior / páginas / Próxima. Com uma página só, mostra só o total. */
export function Pager({ page, pages, total, size, onPage, label = 'itens', dark = false }: PagerProps) {
  const { umaPagina, vazio, de, ate, numeros, pulo } = usePager({ page, pages, total, size });
  if (vazio) {
    return null;
  }
  if (umaPagina) {
    return (
      <span className={cx('ts-pager__texto', dark && 'ts-pager--escuro')}>
        {total} {label}
      </span>
    );
  }
  return (
    <nav aria-label="Paginação" className={cx('ts-pager', dark && 'ts-pager--escuro')}>
      <span className="ts-pager__texto">
        Mostrando {de}–{ate} de {total} {label}
      </span>
      <span className="ts-pager__botoes">
        <button type="button" className="ts-pager__botao" disabled={page === 1} onClick={() => onPage(page - 1)}>
          ‹ Anterior
        </button>
        {numeros.map((n, i) => (
          <span key={n} className="ts-pager__grupo">
            {pulo(i) && (
              <span aria-hidden="true" className="ts-pager__texto">
                …
              </span>
            )}
            <button type="button" aria-current={n === page ? 'page' : undefined} aria-label={`Página ${n}`} className="ts-pager__botao" onClick={() => onPage(n)}>
              {n}
            </button>
          </span>
        ))}
        <button type="button" className="ts-pager__botao" disabled={page === pages} onClick={() => onPage(page + 1)}>
          Próxima ›
        </button>
      </span>
    </nav>
  );
}
