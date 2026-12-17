'use client';

import { cx } from '../../logica/cx';
import { useSearchBox } from './container';
import './style.css';

export type SearchBoxProps = {
  value: string;
  onSearch: (query: string) => void;
  label: string;
  placeholder?: string;
  round?: boolean;
};

/** Busca com lupa: só pesquisa ao clicar na lupa ou apertar Enter, nunca a cada letra. */
export function SearchBox({ value, onSearch, label, placeholder, round = false }: SearchBoxProps) {
  const { rascunho, mudar, enviar } = useSearchBox({ value, onSearch });
  return (
    <form role="search" onSubmit={enviar} className={cx('ts-busca', round && 'ts-busca--redonda')}>
      <input type="search" value={rascunho} aria-label={label} placeholder={placeholder} onChange={mudar} className="ts-busca__campo" />
      <button type="submit" aria-label="Buscar" title="Buscar" className="ts-busca__botao">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4.2-4.2" />
        </svg>
      </button>
    </form>
  );
}
