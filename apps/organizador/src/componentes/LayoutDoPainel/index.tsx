import { PanelLayout } from '@ticketshow/ui';
import { Outlet } from 'react-router';

import { useLayoutDoPainel } from './container';
import './style.css';

export function LayoutDoPainel() {
  const { marca, nomeDoUsuario, itens, caminho, aoNavegar, aoSair } = useLayoutDoPainel();
  return (
    <PanelLayout brand={marca} userName={nomeDoUsuario} items={itens} currentPath={caminho} onNavigate={aoNavegar} onSignOut={aoSair}>
      <Outlet />
    </PanelLayout>
  );
}
