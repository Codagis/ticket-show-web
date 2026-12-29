import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
  Button,
  Drawer,
  EventSections,
  LiveRegion,
  Modal,
  Pager,
  PanelLayout,
  SearchBox,
  Seg,
  SkipLink,
  Switch,
  Tabs,
  VenueForm,
  dataDoCard,
  itemAtual,
  validarPlanta,
} from '../index';

function ComModal() {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <Button onClick={() => setAberto(true)}>Abrir</Button>
      {aberto && (
        <Modal title="Teste" onClose={() => setAberto(false)} footer={<Button>Confirmar</Button>}>
          <input aria-label="Nome" />
        </Modal>
      )}
    </>
  );
}

describe('Modal e Drawer', () => {
  it('foca dentro ao abrir, prende o Tab, fecha no Esc e devolve o foco', async () => {
    const usuario = userEvent.setup();
    render(<ComModal />);
    const abrir = screen.getByRole('button', { name: 'Abrir' });
    await usuario.click(abrir);
    const fechar = screen.getByRole('button', { name: 'Fechar' });
    expect(document.activeElement).toBe(fechar);
    await usuario.tab();
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Nome' }));
    await usuario.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Confirmar' }));
    await usuario.tab();
    expect(document.activeElement).toBe(fechar);
    await usuario.tab({ shift: true });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Confirmar' }));
    await usuario.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(abrir);
  });

  it('Drawer fecha no Esc e tem nome acessível', async () => {
    const onClose = vi.fn();
    render(
      <Drawer title="Pedido #1" onClose={onClose}>
        conteúdo
      </Drawer>,
    );
    expect(screen.getByRole('dialog', { name: 'Pedido #1' })).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('Tabs', () => {
  function ComTabs() {
    const [aba, setAba] = useState('a');
    return (
      <Tabs label="Abas" tabs={[{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }]} value={aba} onChange={setAba}>
        painel {aba}
      </Tabs>
    );
  }

  it('setas, Home e End mudam a aba e o foco; só a aba ativa entra no Tab', async () => {
    const usuario = userEvent.setup();
    render(<ComTabs />);
    const [a, b, c] = screen.getAllByRole('tab');
    expect(a?.tabIndex).toBe(0);
    expect(b?.tabIndex).toBe(-1);
    await usuario.tab();
    expect(document.activeElement).toBe(a);
    await usuario.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(b);
    expect(b?.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel').textContent).toBe('painel b');
    await usuario.keyboard('{End}');
    expect(document.activeElement).toBe(c);
    await usuario.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(a);
    await usuario.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(c);
    await usuario.keyboard('{Home}');
    expect(document.activeElement).toBe(a);
  });
});

describe('controles de formulário', () => {
  it('Switch liga e desliga com espaço e Enter', async () => {
    const onChange = vi.fn();
    const usuario = userEvent.setup();
    render(<Switch checked={false} onChange={onChange} label="Ativar" />);
    await usuario.tab();
    await usuario.keyboard(' ');
    await usuario.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('switch', { name: 'Ativar' }).getAttribute('aria-checked')).toBe('false');
  });

  it('Seg marca a opção ativa com aria-pressed e escolhe pelo teclado', async () => {
    const onChange = vi.fn();
    const usuario = userEvent.setup();
    render(<Seg label="Filtro" options={[{ value: 'a', label: 'Todos' }, { value: 'b', label: 'Faltam' }]} value="a" onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Todos' }).getAttribute('aria-pressed')).toBe('true');
    await usuario.tab();
    await usuario.tab();
    await usuario.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('SearchBox só busca no Enter ou na lupa, não a cada letra', async () => {
    const onSearch = vi.fn();
    const usuario = userEvent.setup();
    render(<SearchBox value="" onSearch={onSearch} label="Buscar eventos" />);
    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar eventos' }), '  jazz ');
    expect(onSearch).not.toHaveBeenCalled();
    await usuario.keyboard('{Enter}');
    expect(onSearch).toHaveBeenCalledWith('jazz');
    await usuario.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(onSearch).toHaveBeenCalledTimes(2);
  });
});

describe('Pager', () => {
  it('mostra o intervalo, marca a página atual e desabilita Anterior na primeira', async () => {
    const onPage = vi.fn();
    render(<Pager page={1} pages={13} total={312} size={25} onPage={onPage} label="participantes" />);
    expect(screen.getByText('Mostrando 1–25 de 312 participantes')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Página 1' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('button', { name: '‹ Anterior' }).hasAttribute('disabled')).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'Página 13' }));
    expect(onPage).toHaveBeenCalledWith(13);
  });
});

describe('VenueForm', () => {
  it('valida nome e planta antes de chamar onEnviar', async () => {
    const onEnviar = vi.fn(() => Promise.resolve());
    const usuario = userEvent.setup();
    render(<VenueForm modo="novo" onEnviar={onEnviar} onFechar={() => undefined} />);
    await usuario.click(screen.getByRole('button', { name: 'Enviar para a equipe' }));
    expect(screen.getByRole('alert').textContent).toBe('Dê um nome ao local.');
    await usuario.type(screen.getByRole('textbox', { name: 'Nome do local' }), 'Teatro');
    await usuario.click(screen.getByRole('button', { name: 'Enviar para a equipe' }));
    expect(screen.getByRole('alert').textContent).toBe('Escolha o arquivo da planta.');
    expect(onEnviar).not.toHaveBeenCalled();
  });

  it('mostra a mensagem de erro que onEnviar lançar', async () => {
    const usuario = userEvent.setup();
    render(
      <VenueForm modo="dados" inicial={{ nome: 'Teatro' }} onEnviar={() => Promise.reject(new Error('Local já existe.'))} onFechar={() => undefined} />,
    );
    await usuario.click(screen.getByRole('button', { name: 'Salvar' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Local já existe.');
  });

  it('recusa tipo e tamanho de planta fora do permitido', () => {
    expect(validarPlanta(new File(['x'], 'a.txt', { type: 'text/plain' }))).toContain('PDF, PNG, JPG ou WebP');
    const grande = new File([new Uint8Array(15 * 1024 * 1024 + 1)], 'a.pdf', { type: 'application/pdf' });
    expect(validarPlanta(grande)).toContain('15 MB');
    expect(validarPlanta(new File(['x'], 'a.png', { type: 'image/png' }))).toBe('');
  });
});

describe('eventos', () => {
  it('data do card no fuso do evento', () => {
    expect(dataDoCard('2027-03-20T23:00:00Z')).toBe('SÁB, 20 MAR · 20:00');
    expect(dataDoCard('2027-03-20T23:00:00Z', 'America/Manaus')).toBe('SÁB, 20 MAR · 19:00');
  });

  it('EventSections esconde seções desligadas ou vazias', () => {
    render(
      <EventSections
        sections={[
          { id: 1, type: 'text', title: 'Sobre', on: true, text: 'Olá' },
          { id: 2, type: 'text', title: 'Desligada', on: false, text: 'x' },
          { id: 3, type: 'faq', title: 'Vazia', on: true, rows: [['', '']] },
        ]}
      />,
    );
    expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual(['Sobre']);
  });
});

describe('SkipLink e LiveRegion', () => {
  it('o SkipLink é o primeiro Tab da página e aponta para o conteúdo', async () => {
    const usuario = userEvent.setup();
    render(
      <>
        <SkipLink />
        <nav>
          <a href="/eventos">Eventos</a>
        </nav>
        <main id="conteudo" tabIndex={-1}>
          Conteúdo
        </main>
      </>,
    );
    await usuario.tab();
    const pular = screen.getByRole('link', { name: 'Pular para o conteúdo' });
    expect(document.activeElement).toBe(pular);
    expect(pular.getAttribute('href')).toBe('#conteudo');
  });

  it('o SkipLink aceita outro alvo e outro texto', () => {
    render(<SkipLink target="lista-de-lugares" label="Pular para a lista de lugares" />);
    expect(screen.getByRole('link', { name: 'Pular para a lista de lugares' }).getAttribute('href')).toBe('#lista-de-lugares');
  });

  it('a LiveRegion anuncia com educação por padrão e troca o texto sem desmontar', () => {
    const { rerender } = render(<LiveRegion text="12 eventos encontrados" />);
    const regiao = screen.getByRole('status');
    expect(regiao.getAttribute('aria-live')).toBe('polite');
    expect(regiao.getAttribute('aria-atomic')).toBe('true');
    rerender(<LiveRegion text="3 eventos encontrados" />);
    expect(screen.getByRole('status')).toBe(regiao);
    expect(regiao.textContent).toBe('3 eventos encontrados');
  });

  it('a LiveRegion urgente vira alerta e a oculta continua lida pelo leitor de tela', () => {
    render(
      <>
        <LiveRegion text="O lugar acabou de ser vendido" assertive />
        <LiveRegion text="Restam 4 minutos" visuallyHidden />
      </>,
    );
    expect(screen.getByRole('alert').getAttribute('aria-live')).toBe('assertive');
    expect(screen.getByRole('status', { name: '' }).className).toContain('ts-anuncio--oculto');
    expect(screen.getByText('Restam 4 minutos')).toBeTruthy();
  });
});

describe('PanelLayout', () => {
  const itens = [
    { href: '/', label: 'Visão geral', exact: true },
    { href: '/eventos', label: 'Eventos' },
  ];

  function painel(caminho: string) {
    const aoNavegar = vi.fn();
    const aoSair = vi.fn();
    render(
      <PanelLayout brand="Painel" userName="Paula" items={itens} currentPath={caminho} onNavigate={aoNavegar} onSignOut={aoSair}>
        <h1>Conteúdo</h1>
      </PanelLayout>,
    );
    return { aoNavegar, aoSair };
  }

  it('marca o item atual: exato na Visão geral e por prefixo nos outros', () => {
    expect(itemAtual({ href: '/', label: 'Visão geral', exact: true }, '/eventos')).toBe(false);
    expect(itemAtual({ href: '/eventos', label: 'Eventos' }, '/eventos/e1')).toBe(true);
    expect(itemAtual({ href: '/eventos', label: 'Eventos' }, '/eventos-antigos')).toBe(false);
    painel('/eventos/e1');
    expect(screen.getByRole('link', { name: 'Eventos' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Visão geral' }).getAttribute('aria-current')).toBeNull();
  });

  it('clique simples e Enter navegam pelo onNavigate; Ctrl+clique fica com o navegador', async () => {
    const usuario = userEvent.setup();
    const { aoNavegar } = painel('/');
    const eventos = screen.getByRole('link', { name: 'Eventos' });

    await usuario.click(eventos);
    expect(aoNavegar).toHaveBeenLastCalledWith('/eventos');

    eventos.focus();
    await usuario.keyboard('{Enter}');
    expect(aoNavegar).toHaveBeenCalledTimes(2);

    await usuario.keyboard('{Control>}');
    await usuario.click(eventos);
    await usuario.keyboard('{/Control}');
    expect(aoNavegar).toHaveBeenCalledTimes(2);
  });

  it('começa pelo "Pular para o conteúdo", tem o menu nomeado e o Sair', async () => {
    const usuario = userEvent.setup();
    const { aoSair } = painel('/');

    await usuario.tab();
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Pular para o conteúdo' }));
    expect(screen.getByRole('navigation', { name: 'Menu do painel' })).toBeTruthy();
    expect(screen.getByRole('main').id).toBe('conteudo');

    await usuario.click(screen.getByRole('button', { name: 'Sair' }));
    expect(aoSair).toHaveBeenCalledTimes(1);
  });
});
