import { AuthProvider, RequireRole } from '@ticketshow/auth';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';

import { auth } from './auth';
import Inicio from './paginas/Inicio';
import './styles.css';

const raiz = document.getElementById('root');
if (!raiz) {
  throw new Error('Elemento #root não encontrado no index.html.');
}

void auth.iniciar().then((montar) => {
  if (!montar) {
    return;
  }
  const router = createBrowserRouter([
    {
      path: '/',
      element: (
        <RequireRole papeis={['organizador']}>
          <Inicio />
        </RequireRole>
      ),
    },
  ]);
  createRoot(raiz).render(
    <StrictMode>
      <AuthProvider adaptador={auth}>
        <RouterProvider router={router} />
      </AuthProvider>
    </StrictMode>,
  );
});
