import { describe, expect, it, vi } from 'vitest';

import { criarAdaptadorBff } from '../../adaptadores/bff';

const usuario = { id: 'u1', email: 'ana@demo.com', nome: 'Ana Souza', papeis: ['participante'] };

describe('adaptador do cliente (BFF)', () => {
  it('lê a sessão do servidor e guarda o token só em memória', async () => {
    const buscar = vi.fn(() => Promise.resolve(Response.json({ usuario, accessToken: 'tk-1', expiraEmSegundos: 300 })));
    const adaptador = criarAdaptadorBff({ fetch: buscar });

    expect(await adaptador.carregar()).toEqual(usuario);
    expect(await adaptador.token()).toBe('tk-1');
    expect(buscar).toHaveBeenCalledTimes(1);
    expect(buscar).toHaveBeenCalledWith('/auth/sessao', expect.objectContaining({ credentials: 'same-origin', cache: 'no-store' }));
    expect(window.localStorage.length).toBe(0);
  });

  it('busca o token de novo quando está perto de expirar', async () => {
    const buscar = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ usuario, accessToken: 'tk-1', expiraEmSegundos: 10 }))
      .mockResolvedValueOnce(Response.json({ usuario, accessToken: 'tk-2', expiraEmSegundos: 300 }));
    const adaptador = criarAdaptadorBff({ fetch: buscar });

    await adaptador.carregar();

    expect(await adaptador.token()).toBe('tk-2');
  });

  it('sai com POST para /auth/sair, sem deixar o logout num link', async () => {
    const enviar = vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => undefined);
    const adaptador = criarAdaptadorBff({ fetch: () => Promise.resolve(new Response(null, { status: 401 })) });

    await adaptador.sair();

    const formulario = enviar.mock.contexts[0] as HTMLFormElement | undefined;
    expect(formulario?.method).toBe('post');
    expect(formulario?.action).toBe(`${window.location.origin}/auth/sair`);
  });

  it('fica anônimo com 401 e falha com outros erros', async () => {
    const anonimo = criarAdaptadorBff({ fetch: () => Promise.resolve(new Response(null, { status: 401 })) });
    const quebrado = criarAdaptadorBff({ fetch: () => Promise.resolve(new Response(null, { status: 502 })) });

    expect(await anonimo.carregar()).toBeNull();
    expect(await anonimo.token()).toBeUndefined();
    await expect(quebrado.carregar()).rejects.toThrow('502');
  });
});
