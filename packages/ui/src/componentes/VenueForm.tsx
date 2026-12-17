import { useRef, useState } from 'react';

import { cx, foco } from '../classes';
import { Button } from './Button';
import { Input, Textarea } from './Input';
import { Modal } from './Modal';

export const TIPOS_DE_PLANTA = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
export const TAMANHO_MAXIMO_DA_PLANTA = 15 * 1024 * 1024;

export type DadosDoLocal = { nome: string; endereco: string; cidade: string; observacoes: string };

/** novo: dados + planta · planta: só uma nova planta · dados: só nome, endereço e cidade. */
export type ModoDoFormulario = 'novo' | 'planta' | 'dados';

export type VenueFormProps = {
  modo: ModoDoFormulario;
  inicial?: Partial<DadosDoLocal>;
  onEnviar: (dados: DadosDoLocal, planta: File | null) => Promise<void>;
  onFechar: () => void;
};

export function validarPlanta(arquivo: File): string {
  if (!TIPOS_DE_PLANTA.includes(arquivo.type)) {
    return 'Envie a planta em PDF, PNG, JPG ou WebP.';
  }
  if (arquivo.size > TAMANHO_MAXIMO_DA_PLANTA) {
    return 'Arquivo muito grande (máx. 15 MB).';
  }
  return '';
}

const titulos: Record<ModoDoFormulario, string> = { novo: 'Novo local', planta: 'Enviar nova planta', dados: 'Dados do local' };

/** Cadastro de local e envio da planta. Só desenha e valida: o envio de verdade é o onEnviar de quem usa. */
export function VenueForm({ modo, inicial, onEnviar, onFechar }: VenueFormProps) {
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

  async function enviar() {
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

  return (
    <Modal
      title={titulos[modo]}
      onClose={onFechar}
      width={560}
      footer={
        <>
          <Button variant="secondary" onClick={onFechar}>
            Cancelar
          </Button>
          <Button disabled={enviando} onClick={() => void enviar()}>
            {enviando ? 'Enviando…' : modo === 'dados' ? 'Salvar' : 'Enviar para a equipe'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        {pedeDados && (
          <>
            <Input label="Nome do local" value={dados.nome} placeholder="Ex.: Teatro Municipal" onChange={(e) => setDados({ ...dados, nome: e.target.value })} />
            <div className="flex flex-wrap gap-2.5">
              <div className="flex-[2_1_240px]">
                <Input label="Endereço" value={dados.endereco} placeholder="Rua, número" onChange={(e) => setDados({ ...dados, endereco: e.target.value })} />
              </div>
              <div className="flex-[1_1_160px]">
                <Input label="Cidade" value={dados.cidade} placeholder="Cidade – UF" onChange={(e) => setDados({ ...dados, cidade: e.target.value })} />
              </div>
            </div>
          </>
        )}
        {pedePlanta && (
          <>
            <div className="flex flex-col gap-1.5">
              <strong className="text-sm">Planta do local</strong>
              <input
                ref={seletor}
                type="file"
                hidden
                accept={TIPOS_DE_PLANTA.join(',')}
                onChange={(e) => {
                  escolher(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => seletor.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setArrastando(true);
                }}
                onDragLeave={() => setArrastando(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setArrastando(false);
                  escolher(e.dataTransfer.files[0]);
                }}
                className={cx(
                  'flex cursor-pointer items-center gap-3.5 rounded-xl border-[1.5px] border-dashed px-4 py-3.5 text-left text-inherit',
                  arrastando && 'border-accent bg-info-bg',
                  !arrastando && planta && 'border-success bg-success-bg',
                  !arrastando && !planta && 'border-input bg-page',
                  foco,
                )}
              >
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-xl">
                  {planta ? '✓' : '📐'}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <strong className="truncate text-[15px]">{planta ? planta.name : 'Escolher a planta (PDF ou imagem)'}</strong>
                  <span className="text-[13px] text-muted">
                    {planta
                      ? `${Math.round(planta.size / 1024)} KB · clique para trocar`
                      : 'PDF, PNG, JPG ou WebP, até 15 MB. Pode arrastar o arquivo até aqui.'}
                  </span>
                </span>
              </button>
            </div>
            <Textarea
              label="Observações para a equipe (opcional)"
              maxLength={1000}
              value={dados.observacoes}
              placeholder="Ex.: plateia com 12 filas de 20 cadeiras, camarote no 1º andar, pista em pé para 800 pessoas."
              onChange={(e) => setDados({ ...dados, observacoes: e.target.value })}
            />
            <span className="text-xs text-muted">
              A equipe monta cadeiras, blocos, setores e pista a partir da planta.{' '}
              {modo === 'novo' ? 'Você recebe um e-mail quando o mapa estiver pronto.' : 'O mapa atual continua valendo até a atualização.'}
            </span>
          </>
        )}
        {erro && (
          <span role="alert" className="rounded-input bg-danger-bg px-3 py-2.5 text-[13px] text-[#7A1A12]">
            {erro}
          </span>
        )}
      </div>
    </Modal>
  );
}
