import { Button } from '../Button';
import { SkipLink } from '../SkipLink';
import { usePanelLayout, type PanelItem, type PanelLayoutProps } from './container';
import './style.css';

export function PanelLayout({ brand, userName, items, currentPath, onNavigate, onSignOut, navLabel = 'Menu do painel', children }: PanelLayoutProps) {
  const { links } = usePanelLayout(items, currentPath, onNavigate);
  return (
    <div className="ts-painel">
      <SkipLink />
      <header className="ts-painel__topo">
        <span className="ts-painel__marca">{brand}</span>
        <div className="ts-painel__conta">
          <span className="ts-painel__usuario">{userName}</span>
          <Button variant="secondary" size="sm" onClick={onSignOut}>
            Sair
          </Button>
        </div>
      </header>
      <nav aria-label={navLabel} className="ts-painel__menu">
        <ul className="ts-painel__lista">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} aria-current={link.atual} onClick={link.aoClicar} className="ts-painel__link">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <main id="conteudo" tabIndex={-1} className="ts-painel__conteudo">
        {children}
      </main>
    </div>
  );
}

export type { PanelItem, PanelLayoutProps };
