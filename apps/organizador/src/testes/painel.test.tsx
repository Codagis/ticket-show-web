import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, type AdaptadorAuth, type Area, type Usuario } from '@ticketshow/auth';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { ITENS_DO_MENU } from '../areas';
import { ROTAS } from '../rotas';

const organizadora: Usuario = { id: 'u1', email: 'org@demo.com', nome: 'Marina Duarte', papeis: ['organizador'] };
const participante: Usuario = { id: 'u2', email: 'ana@demo.com', nome: 'Ana Souza', papeis: ['participante'] };
const todasAsAreas: Area[] = ITENS_DO_MENU.map((item) => item.area);

function abrir(rota: string, usuario: Usuario, areas: Area[]) {
  const adaptador: AdaptadorAuth = {
    carregar: vi.fn(() => Promise.resolve(usuario)),
    entrar: vi.fn(() => Promise.resolve()),
    sair: vi.fn(() => Promise.resolve()),
    token: vi.fn(() => Promise.resolve('tk')),
  };
  const carregarAreas = vi.fn(() => Promise.resolve(areas));
  const router = createMemoryRouter(ROTAS, { initialEntries: [rota] });
  render(
    <AuthProvider adaptador={adaptador} carregarAreas={carregarAreas}>
      <RouterProvider router={router} />
    </AuthProvider>,
  );
  return { adaptador, router };
}

function linksDoMenu() {
  return within(screen.getByRole('navigation', { name: 'Menu do painel' }))
    .getAllByRole('link')
    .map((link) => link.textContent);
}

describe('painel do organizador', () => {
  it('o "Somente check-in" só vê Check-in no menu e é levado para lá', async () => {
    const { router } = abrir('/', organizadora, ['checkin']);

    expect(await screen.findByRole('heading', { name: 'Check-in' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/checkin');
    expect(linksDoMenu()).toEqual(['Check-in']);
  });

  it.each(['/eventos', '/participantes', '/cupons', '/locais', '/financeiro', '/configuracoes'])(
    'o "Somente check-in" que abre %s é redirecionado para o Check-in',
    async (rota) => {
      const { router } = abrir(rota, organizadora, ['checkin']);

      expect(await screen.findByRole('heading', { name: 'Check-in' })).toBeTruthy();
      expect(router.state.location.pathname).toBe('/checkin');
    },
  );

  it('o Financeiro vê Visão geral e Financeiro e é barrado em Eventos', async () => {
    const { router } = abrir('/eventos', organizadora, ['dashboard', 'financeiro']);

    expect(await screen.findByRole('heading', { name: 'Visão geral' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/');
    expect(linksDoMenu()).toEqual(['Visão geral', 'Financeiro']);
  });

  it('o Proprietário vê as oito áreas e o item atual fica marcado', async () => {
    abrir('/cupons', organizadora, todasAsAreas);

    expect(await screen.findByRole('heading', { name: 'Cupons' })).toBeTruthy();
    expect(linksDoMenu()).toEqual(ITENS_DO_MENU.map((item) => item.rotulo));
    expect(screen.getByRole('link', { name: 'Cupons' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Visão geral' }).getAttribute('aria-current')).toBeNull();
  });

  it('rota desconhecida volta para a primeira área permitida', async () => {
    const { router } = abrir('/nao-existe', organizadora, ['checkin']);

    expect(await screen.findByRole('heading', { name: 'Check-in' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/checkin');
  });

  it('membro sem nenhuma área vê o aviso de papel sem acesso', async () => {
    abrir('/', organizadora, []);

    expect(await screen.findByText('Seu papel na equipe não dá acesso a esta área.')).toBeTruthy();
    expect(screen.queryAllByRole('link', { name: 'Check-in' })).toEqual([]);
  });

  it('quem não é organizador não vê o painel', async () => {
    abrir('/', participante, []);

    expect(await screen.findByText('Você não tem acesso a esta página.')).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Menu do painel' })).toBeNull();
  });

  it('tem o "Pular para o conteúdo", o conteúdo principal e o botão Sair', async () => {
    const { adaptador } = abrir('/', organizadora, todasAsAreas);

    expect(await screen.findByRole('heading', { name: 'Visão geral' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Pular para o conteúdo' }).getAttribute('href')).toBe('#conteudo');
    expect(screen.getByRole('main').id).toBe('conteudo');
    expect(screen.getByText('Marina Duarte')).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: 'Sair' }));

    expect(adaptador.sair).toHaveBeenCalledTimes(1);
  });
});
