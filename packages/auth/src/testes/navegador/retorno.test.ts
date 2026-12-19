import { describe, expect, it } from 'vitest';

import { validarRetorno } from '../../logica/retorno';

const opcoes = { origem: 'https://ingressos.com', permitidos: ['https://produtor.ingressos.com'] };

describe('validarRetorno', () => {
  it.each([
    ['/busca?q=rock#topo', '/busca?q=rock#topo'],
    ['https://ingressos.com/meus-ingressos', 'https://ingressos.com/meus-ingressos'],
    ['https://produtor.ingressos.com/eventos', 'https://produtor.ingressos.com/eventos'],
  ])('aceita %s', (valor, esperado) => {
    expect(validarRetorno(valor, opcoes)).toBe(esperado);
  });

  it.each([
    'https://golpe.com',
    'https://produtor.ingressos.com.golpe.com/',
    'https://ingressos.com@golpe.com/',
    '//golpe.com',
    '/\\golpe.com',
    '/\t/golpe.com',
    'javascript:alert(1)',
    'data:text/html,oi',
    'busca',
    '',
    null,
    undefined,
  ])('troca %s pela raiz', (valor) => {
    expect(validarRetorno(valor, opcoes)).toBe('/');
  });
});
