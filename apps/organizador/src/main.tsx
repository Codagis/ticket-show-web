import { QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@ticketshow/auth';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';

import { carregarAreas, consultas } from './api';
import { auth } from './auth';
import { ROTAS } from './rotas';
import './styles.css';

const raiz = document.getElementById('root');
if (!raiz) {
  throw new Error('Elemento #root não encontrado no index.html.');
}

void auth.iniciar().then((montar) => {
  if (!montar) {
    return;
  }
  const router = createBrowserRouter(ROTAS);
  createRoot(raiz).render(
    <StrictMode>
      <QueryClientProvider client={consultas}>
        <AuthProvider adaptador={auth} carregarAreas={carregarAreas}>
          <RouterProvider router={router} />
        </AuthProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
});
