import { Button, SkipLink } from '@ticketshow/ui';
import { NavLink, Outlet } from 'react-router';

import { useLayoutDoPainel } from './container';
import './style.css';

export function LayoutDoPainel() {
  const { marca, nomeDoUsuario, itens, aoSair } = useLayoutDoPainel();
  return (
    <div className="ts-painel">
      <SkipLink />
      <header className="ts-painel__topo">
        <span className="ts-painel__marca">{marca}</span>
        <div className="ts-painel__conta">
          <span className="ts-painel__usuario">{nomeDoUsuario}</span>
          <Button variant="secondary" size="sm" onClick={aoSair}>
            Sair
          </Button>
        </div>
      </header>
      <nav aria-label="Menu do painel" className="ts-painel__menu">
        <ul className="ts-painel__lista">
          {itens.map((item) => (
            <li key={item.area}>
              <NavLink to={item.rota} end={item.exato} className="ts-painel__link">
                {item.rotulo}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main id="conteudo" tabIndex={-1} className="ts-painel__conteudo">
        <Outlet />
      </main>
    </div>
  );
}
