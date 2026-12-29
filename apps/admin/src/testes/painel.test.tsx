import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, type AdaptadorAuth, type Usuario } from '@ticketshow/auth';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ITENS_DO_MENU } from '../menu';
import { ROTAS } from '../rotas';

const admin: Usuario = { id: 'u1', email: 'equipe@demo.com', nome: 'Paula Reis', papeis: ['participante', 'admin'] };
const organizadora: Usuario = { id: 'u2', email: 'org@demo.com', nome: 'Marina Duarte', papeis: ['participante', 'organizador'] };
const participante: Usuario = { id: 'u3', email: 'ana@demo.com', nome: 'Ana Souza', papeis: ['participante'] };

const fetchEspiao = vi.fn(() => Promise.resolve(new Response('{}')));

beforeEach(() => {
  vi.stubGlobal('fetch', fetchEspiao);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchEspiao.mockClear();
});

function abrir(rota: string, usuario: Usuario) {
  const adaptador: AdaptadorAuth = {
    carregar: vi.fn(() => Promise.resolve(usuario)),
    entrar: vi.fn(() => Promise.resolve()),
    sair: vi.fn(() => Promise.resolve()),
    token: vi.fn(() => Promise.resolve('tk')),
  };
  const router = createMemoryRouter(ROTAS, { initialEntries: [rota] });
  render(
    <AuthProvider adaptador={adaptador}>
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

describe('painel do admin', () => {
  it('o admin vê o menu inteiro da plataforma, com a Visão geral marcada', async () => {
    abrir('/', admin);

    expect(await screen.findByRole('heading', { name: 'Visão geral' })).toBeTruthy();
    expect(linksDoMenu()).toEqual(ITENS_DO_MENU.map((item) => item.rotulo));
    expect(screen.getByRole('link', { name: 'Visão geral' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByText('Paula Reis')).toBeTruthy();
  });

  it('clicar num item do menu navega sem recarregar e marca o item novo', async () => {
    const { router } = abrir('/', admin);
    await screen.findByRole('heading', { name: 'Visão geral' });

    await userEvent.click(screen.getByRole('link', { name: 'Pedidos e reembolsos' }));

    expect(await screen.findByRole('heading', { name: 'Pedidos e reembolsos' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/pedidos');
    expect(screen.getByRole('link', { name: 'Pedidos e reembolsos' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Visão geral' }).getAttribute('aria-current')).toBeNull();
  });

  it.each(ITENS_DO_MENU.map((item) => [item.rota, item.rotulo]))('a rota %s abre a área «%s»', async (rota, rotulo) => {
    abrir(rota, admin);

    expect(await screen.findByRole('heading', { name: rotulo })).toBeTruthy();
  });

  it('rota desconhecida volta para a Visão geral', async () => {
    const { router } = abrir('/nao-existe', admin);

    expect(await screen.findByRole('heading', { name: 'Visão geral' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/');
  });

  it.each([
    ['organizador', organizadora],
    ['participante', participante],
  ])('o %s vê «Acesso restrito», sem menu e sem nenhuma chamada à API', async (_papel, usuario) => {
    abrir('/pedidos', usuario);

    expect(await screen.findByRole('heading', { name: 'Acesso restrito' })).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Menu do painel' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Pedidos e reembolsos' })).toBeNull();
    expect(fetchEspiao).not.toHaveBeenCalled();
  });

  it('no «Acesso restrito» dá para sair e entrar com outra conta', async () => {
    const { adaptador } = abrir('/', participante);

    await userEvent.click(await screen.findByRole('button', { name: 'Sair e entrar com outra conta' }));

    expect(adaptador.sair).toHaveBeenCalledTimes(1);
  });

  it('tem o «Pular para o conteúdo», o conteúdo principal e o botão Sair', async () => {
    const { adaptador } = abrir('/', admin);

    expect(await screen.findByRole('heading', { name: 'Visão geral' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Pular para o conteúdo' }).getAttribute('href')).toBe('#conteudo');
    expect(screen.getByRole('main').id).toBe('conteudo');

    await userEvent.click(screen.getByRole('button', { name: 'Sair' }));

    expect(adaptador.sair).toHaveBeenCalledTimes(1);
  });
});

describe('sem indexação', () => {
  it('o index.html pede noindex e nofollow', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
    expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
  });

  it('o robots.txt bloqueia tudo', () => {
    const robots = readFileSync(resolve(process.cwd(), 'public/robots.txt'), 'utf8');
    expect(robots).toBe('User-agent: *\nDisallow: /\n');
  });
});
