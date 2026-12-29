import { Button } from '@ticketshow/ui';

import { useAcessoRestrito } from './container';
import './style.css';

export default function AcessoRestrito() {
  const { titulo, texto, aoSair } = useAcessoRestrito();
  return (
    <main id="conteudo" className="ts-pg-acesso-restrito">
      <h1 className="ts-pg-acesso-restrito__titulo">{titulo}</h1>
      <p className="ts-pg-acesso-restrito__texto">{texto}</p>
      <Button variant="secondary" onClick={aoSair}>
        Sair e entrar com outra conta
      </Button>
    </main>
  );
}
