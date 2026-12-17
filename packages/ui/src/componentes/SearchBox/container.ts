'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';

export function useSearchBox({ value, onSearch }: { value: string; onSearch: (query: string) => void }) {
  const [rascunho, setRascunho] = useState(value);
  const [ultimoValor, setUltimoValor] = useState(value);
  if (value !== ultimoValor) {
    setUltimoValor(value);
    setRascunho(value);
  }

  function mudar(evento: ChangeEvent<HTMLInputElement>) {
    setRascunho(evento.target.value);
    if (!evento.target.value && value) {
      onSearch('');
    }
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    onSearch(rascunho.trim());
  }

  return { rascunho, mudar, enviar };
}
