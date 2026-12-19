import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import Sessao from '@/componentes/Sessao';

import './globals.css';

export const metadata: Metadata = {
  title: 'Ticket Show',
  description: 'Ingressos para shows, teatro, festas e eventos.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <Sessao>{children}</Sessao>
      </body>
    </html>
  );
}
