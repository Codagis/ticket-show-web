import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AuthProvider, RequireArea, RequireRole, useSession, type AdaptadorAuth, type Area, type Usuario } from '../../index';

const organizadora: Usuario = { id: 'u3', email: 'org@demo.com', nome: 'Marina Duarte', papeis: ['participante', 'organizador'] };

function adaptadorCom(usuario: Usuario | null | Error) {
  let avisar: (novo: Usuario | null) => void = () => undefined;
  const adaptador: AdaptadorAuth = {
    carregar: vi.fn(() => {
      if (usuario instanceof Error) {
        return Promise.reject(usuario);
      }
      return Promise.resolve(usuario);
    }),
    entrar: vi.fn(() => Promise.resolve()),
    sair: vi.fn(() => Promise.resolve()),
    token: vi.fn(() => Promise.resolve('tk')),
    observar: (aoMudar) => {
      avisar = aoMudar;
      return () => undefined;
    },
  };
  return { adaptador, avisar: (novo: Usuario | null) => avisar(novo) };
}

function Nome() {
  const sessao = useSession();
  return <p>{sessao.usuario?.nome ?? sessao.status}</p>;
}

describe('AuthProvider, RequireRole e RequireArea', () => {
  it('mostra "Entrando…" e manda para o login guardando a página atual', async () => {
    window.history.replaceState(null, '', '/eventos?aba=1');
    const { adaptador } = adaptadorCom(null);

    render(
      <AuthProvider adaptador={adaptador}>
        <RequireRole papeis={['organizador']}>
          <p>Painel</p>
        </RequireRole>
      </AuthProvider>,
    );

    expect(screen.getByRole('status').textContent).toBe('Entrando…');
    await vi.waitFor(() => {
      expect(adaptador.entrar).toHaveBeenCalledWith('/eventos?aba=1');
    });
    expect(screen.queryByText('Painel')).toBeNull();
  });

  it('libera quem tem o papel e barra quem não tem', async () => {
    const { adaptador } = adaptadorCom(organizadora);

    render(
      <AuthProvider adaptador={adaptador}>
        <RequireRole papeis={['organizador']}>
          <p>Painel</p>
        </RequireRole>
        <RequireRole papeis={['admin']}>
          <p>Admin</p>
        </RequireRole>
        <Nome />
      </AuthProvider>,
    );

    expect(await screen.findByText('Painel')).toBeTruthy();
    expect(screen.getByText('Marina Duarte')).toBeTruthy();
    expect(screen.queryByText('Admin')).toBeNull();
    expect(screen.getByText('Você não tem acesso a esta página.')).toBeTruthy();
    expect(adaptador.entrar).not.toHaveBeenCalled();
  });

  it('libera a área só para quem tem acesso a ela na equipe', async () => {
    const { adaptador } = adaptadorCom(organizadora);
    const carregarAreas = vi.fn((token: string) => Promise.resolve<Area[]>(token === 'tk' ? ['dashboard', 'eventos'] : []));

    render(
      <AuthProvider adaptador={adaptador} carregarAreas={carregarAreas}>
        <RequireArea area="eventos">
          <p>Eventos</p>
        </RequireArea>
        <RequireArea area="financeiro">
          <p>Saldo</p>
        </RequireArea>
      </AuthProvider>,
    );

    expect(await screen.findByText('Eventos')).toBeTruthy();
    expect(screen.queryByText('Saldo')).toBeNull();
    expect(screen.getByText('Seu papel na equipe não dá acesso a esta área.')).toBeTruthy();
  });

  it('mostra o erro do login com "Tentar de novo"', async () => {
    const { adaptador } = adaptadorCom(new Error('callback'));

    render(
      <AuthProvider adaptador={adaptador}>
        <RequireRole papeis={['participante']}>
          <p>Ingressos</p>
        </RequireRole>
      </AuthProvider>,
    );

    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível entrar. Tente de novo.');
    act(() => {
      screen.getByRole('button', { name: 'Tentar de novo' }).click();
    });
    expect(adaptador.entrar).toHaveBeenCalledTimes(1);
  });

  it('volta para o login quando a sessão termina em outro app (logout global)', async () => {
    const { adaptador, avisar } = adaptadorCom(organizadora);

    render(
      <AuthProvider adaptador={adaptador}>
        <RequireRole papeis={['organizador']}>
          <p>Painel</p>
        </RequireRole>
      </AuthProvider>,
    );
    await screen.findByText('Painel');

    act(() => {
      avisar(null);
    });

    await vi.waitFor(() => {
      expect(adaptador.entrar).toHaveBeenCalled();
    });
    expect(screen.queryByText('Painel')).toBeNull();
  });

  it('useSession fora do AuthProvider avisa o erro', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Nome />)).toThrow('useSession precisa estar dentro de <AuthProvider>.');
  });
});
