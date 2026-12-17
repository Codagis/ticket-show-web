'use client';

import { Button } from '../Button';
import { Input } from '../Input';
import { Modal } from '../Modal';
import { Textarea } from '../Textarea';
import { TIPOS_DE_PLANTA, useVenueForm, type DadosDoLocal, type ModoDoFormulario } from './container';
import './style.css';

export type VenueFormProps = {
  modo: ModoDoFormulario;
  inicial?: Partial<DadosDoLocal>;
  onEnviar: (dados: DadosDoLocal, planta: File | null) => Promise<void>;
  onFechar: () => void;
};

/** Cadastro de local e envio da planta. Só desenha e valida: o envio de verdade é o onEnviar de quem usa. */
export function VenueForm({ modo, inicial, onEnviar, onFechar }: VenueFormProps) {
  const { seletor, ...f } = useVenueForm({ modo, inicial, onEnviar });
  return (
    <Modal
      title={f.titulo}
      onClose={onFechar}
      width={560}
      footer={
        <>
          <Button variant="secondary" onClick={onFechar}>
            Cancelar
          </Button>
          <Button disabled={f.enviando} onClick={f.enviar}>
            {f.textoDoBotao}
          </Button>
        </>
      }
    >
      <div className="ts-local">
        {f.pedeDados && (
          <>
            <Input label="Nome do local" value={f.dados.nome} placeholder="Ex.: Teatro Municipal" onChange={f.mudar('nome')} />
            <div className="ts-local__linha">
              <div className="ts-local__endereco">
                <Input label="Endereço" value={f.dados.endereco} placeholder="Rua, número" onChange={f.mudar('endereco')} />
              </div>
              <div className="ts-local__cidade">
                <Input label="Cidade" value={f.dados.cidade} placeholder="Cidade – UF" onChange={f.mudar('cidade')} />
              </div>
            </div>
          </>
        )}
        {f.pedePlanta && (
          <>
            <div className="ts-local__planta">
              <strong className="ts-local__rotulo">Planta do local</strong>
              <input ref={seletor} type="file" hidden accept={TIPOS_DE_PLANTA.join(',')} onChange={f.aoEscolherArquivo} />
              <button type="button" onClick={f.abrirSeletor} onDragOver={f.aoArrastar} onDragLeave={f.aoSairDoArraste} onDrop={f.aoSoltar} className={f.classeDaArea}>
                <span aria-hidden="true" className="ts-local__icone">
                  {f.planta ? '✓' : '📐'}
                </span>
                <span className="ts-local__arquivo">
                  <strong className="ts-local__nome-arquivo">{f.nomeDoArquivo}</strong>
                  <span className="ts-local__detalhe">{f.detalheDoArquivo}</span>
                </span>
              </button>
            </div>
            <Textarea
              label="Observações para a equipe (opcional)"
              maxLength={1000}
              value={f.dados.observacoes}
              placeholder="Ex.: plateia com 12 filas de 20 cadeiras, camarote no 1º andar, pista em pé para 800 pessoas."
              onChange={f.mudar('observacoes')}
            />
            <span className="ts-local__dica">{f.dica}</span>
          </>
        )}
        {f.erro && (
          <span role="alert" className="ts-local__erro">
            {f.erro}
          </span>
        )}
      </div>
    </Modal>
  );
}
