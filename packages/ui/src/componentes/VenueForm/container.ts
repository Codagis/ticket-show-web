'use client';

import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';

import { cx } from '../../logica/cx';

export const TIPOS_DE_PLANTA = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
export const TAMANHO_MAXIMO_DA_PLANTA = 15 * 1024 * 1024;

export type DadosDoLocal = { nome: string; endereco: string; cidade: string; observacoes: string };

/** novo: dados + planta · planta: só uma nova planta · dados: só nome, endereço e cidade. */
export type ModoDoFormulario = 'novo' | 'planta' | 'dados';

const TITULOS: Record<ModoDoFormulario, string> = { novo: 'Novo local', planta: 'Enviar nova planta', dados: 'Dados do local' };

export function validarPlanta(arquivo: File): string {
  if (!TIPOS_DE_PLANTA.includes(arquivo.type)) {
    return 'Envie a planta em PDF, PNG, JPG ou WebP.';
  }
  if (arquivo.size > TAMANHO_MAXIMO_DA_PLANTA) {
    return 'Arquivo muito grande (máx. 15 MB).';
  }
  return '';
}

type Entrada = {
  modo: ModoDoFormulario;
  inicial?: Partial<DadosDoLocal> | undefined;
  onEnviar: (dados: DadosDoLocal, planta: File | null) => Promise<void>;
};

export function useVenueForm({ modo, inicial, onEnviar }: Entrada) {
  const [dados, setDados] = useState<DadosDoLocal>({ nome: '', endereco: '', cidade: '', observacoes: '', ...inicial });
  const [planta, setPlanta] = useState<File | null>(null);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const seletor = useRef<HTMLInputElement>(null);
  const pedeDados = modo !== 'planta';
  const pedePlanta = modo !== 'dados';

  function escolher(arquivo: File | undefined) {
    if (!arquivo) {
      return;
    }
    const problema = validarPlanta(arquivo);
    setErro(problema);
    if (!problema) {
      setPlanta(arquivo);
    }
  }

  async function enviarDados() {
    if (pedeDados && !dados.nome.trim()) {
      setErro('Dê um nome ao local.');
      return;
    }
    if (pedePlanta && !planta) {
      setErro('Escolha o arquivo da planta.');
      return;
    }
    setEnviando(true);
    setErro('');
    try {
      await onEnviar(dados, planta);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível enviar.');
    }
    setEnviando(false);
  }

  return {
    dados,
    planta,
    erro,
    enviando,
    seletor,
    pedeDados,
    pedePlanta,
    titulo: TITULOS[modo],
    textoDoBotao: enviando ? 'Enviando…' : modo === 'dados' ? 'Salvar' : 'Enviar para a equipe',
    nomeDoArquivo: planta ? planta.name : 'Escolher a planta (PDF ou imagem)',
    detalheDoArquivo: planta
      ? `${Math.round(planta.size / 1024)} KB · clique para trocar`
      : 'PDF, PNG, JPG ou WebP, até 15 MB. Pode arrastar o arquivo até aqui.',
    dica: `A equipe monta cadeiras, blocos, setores e pista a partir da planta. ${
      modo === 'novo' ? 'Você recebe um e-mail quando o mapa estiver pronto.' : 'O mapa atual continua valendo até a atualização.'
    }`,
    classeDaArea: cx('ts-local__area', arrastando && 'ts-local__area--arrastando', !arrastando && planta && 'ts-local__area--escolhida'),
    mudar: (campo: keyof DadosDoLocal) => (evento: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setDados((atual) => ({ ...atual, [campo]: evento.target.value })),
    enviar: () => {
      void enviarDados();
    },
    abrirSeletor: () => seletor.current?.click(),
    aoEscolherArquivo: (evento: ChangeEvent<HTMLInputElement>) => {
      escolher(evento.target.files?.[0]);
      evento.target.value = '';
    },
    aoArrastar: (evento: DragEvent<HTMLButtonElement>) => {
      evento.preventDefault();
      setArrastando(true);
    },
    aoSairDoArraste: () => setArrastando(false),
    aoSoltar: (evento: DragEvent<HTMLButtonElement>) => {
      evento.preventDefault();
      setArrastando(false);
      escolher(evento.dataTransfer.files[0]);
    },
  };
}
