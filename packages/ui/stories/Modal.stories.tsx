import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button, Input, Modal } from '../src';

function Exemplo() {
  const [aberto, setAberto] = useState(true);
  return (
    <>
      <Button onClick={() => setAberto(true)}>Abrir</Button>
      {aberto && (
        <Modal
          title="Convidar membro"
          onClose={() => setAberto(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setAberto(false)}>
                Cancelar
              </Button>
              <Button onClick={() => setAberto(false)}>Enviar convite</Button>
            </>
          }
        >
          <Input label="E-mail" />
        </Modal>
      )}
    </>
  );
}

const meta = { title: 'Sobreposição/Modal', component: Modal, args: { title: 'Convidar membro', onClose: () => undefined, children: null } } satisfies Meta<typeof Modal>;
export default meta;

export const Aberto: StoryObj<typeof meta> = { render: () => <Exemplo /> };
