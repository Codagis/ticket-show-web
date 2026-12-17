import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { Inicio } from './componentes/Inicio';
import './styles.css';

const raiz = document.getElementById('root');
if (!raiz) {
  throw new Error('Elemento #root não encontrado no index.html.');
}

createRoot(raiz).render(
  <StrictMode>
    <Inicio />
  </StrictMode>,
);
