import { useState } from 'react';

import { cx, foco } from '../classes';

export type SearchBoxProps = {
  value: string;
  onSearch: (query: string) => void;
  label: string;
  placeholder?: string;
  round?: boolean;
};

/** Busca com lupa: só pesquisa ao clicar na lupa ou apertar Enter, nunca a cada letra. */
export function SearchBox({ value, onSearch, label, placeholder, round = false }: SearchBoxProps) {
  const [rascunho, setRascunho] = useState(value);
  const [ultimoValor, setUltimoValor] = useState(value);
  if (value !== ultimoValor) {
    setUltimoValor(value);
    setRascunho(value);
  }
  return (
    <form
      role="search"
      className="flex min-w-0"
      onSubmit={(evento) => {
        evento.preventDefault();
        onSearch(rascunho.trim());
      }}
    >
      <input
        type="search"
        value={rascunho}
        aria-label={label}
        placeholder={placeholder}
        onChange={(evento) => {
          setRascunho(evento.target.value);
          if (!evento.target.value && value) {
            onSearch('');
          }
        }}
        className={cx(
          'min-h-[42px] min-w-0 flex-1 border border-r-0 border-input bg-surface px-3 text-sm text-ink placeholder:text-muted',
          'focus:outline-2 focus:outline-offset-1 focus:outline-accent',
          round ? 'rounded-l-full pl-4' : 'rounded-l-input',
        )}
      />
      <button
        type="submit"
        aria-label="Buscar"
        title="Buscar"
        className={cx(
          'flex min-w-[46px] cursor-pointer items-center justify-center border-0 bg-accent px-3.5 text-white',
          round ? 'rounded-r-full' : 'rounded-r-input',
          foco,
        )}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4.2-4.2" />
        </svg>
      </button>
    </form>
  );
}
