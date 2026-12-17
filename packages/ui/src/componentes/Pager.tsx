import { cx, foco } from '../classes';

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
  const texto = dark ? 'text-[#A9A9B6]' : 'text-muted';
  if (pages <= 1) {
    return total > 0 ? <span className={cx('text-[13px]', texto)}>{total} {label}</span> : null;
  }
  const de = (page - 1) * size + 1;
  const ate = Math.min(total, page * size);
  const numeros = [...new Set([1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages))].sort(
    (a, b) => a - b,
  );
  const botao = (ativo: boolean) =>
    cx(
      'min-h-[34px] min-w-[34px] cursor-pointer rounded-[9px] border px-2.5 text-[13px] font-semibold',
      'disabled:cursor-not-allowed disabled:opacity-45',
      dark && (ativo ? 'border-[#4F6BFF] bg-[#4F6BFF] text-white' : 'border-[#2A2A31] bg-[#2A2A31] text-white'),
      !dark && (ativo ? 'border-accent bg-accent text-white' : 'border-line-strong bg-surface text-ink'),
      foco,
    );
  return (
    <nav aria-label="Paginação" className="flex flex-wrap items-center justify-between gap-2.5">
      <span className={cx('text-[13px]', texto)}>
        Mostrando {de}–{ate} de {total} {label}
      </span>
      <span className="flex flex-wrap items-center gap-1">
        <button type="button" className={botao(false)} disabled={page === 1} onClick={() => onPage(page - 1)}>
          ‹ Anterior
        </button>
        {numeros.map((n, i) => {
          const anterior = numeros[i - 1];
          return (
            <span key={n} className="flex items-center gap-1">
              {anterior !== undefined && n - anterior > 1 && (
                <span aria-hidden="true" className={texto}>
                  …
                </span>
              )}
              <button
                type="button"
                aria-current={n === page ? 'page' : undefined}
                aria-label={`Página ${n}`}
                className={botao(n === page)}
                onClick={() => onPage(n)}
              >
                {n}
              </button>
            </span>
          );
        })}
        <button type="button" className={botao(false)} disabled={page === pages} onClick={() => onPage(page + 1)}>
          Próxima ›
        </button>
      </span>
    </nav>
  );
}
