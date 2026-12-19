import { describe, expect, it } from 'vitest';
import type { z } from 'zod';

import { esquemaComprador, esquemaCupom, esquemaTitular, type CupomPreenchido } from './index';

function erros(resultado: z.ZodSafeParseResult<unknown>): Record<string, string> {
  const mapa: Record<string, string> = {};
  for (const problema of resultado.error?.issues ?? []) {
    mapa[problema.path.join('.')] ??= problema.message;
  }
  return mapa;
}

describe('esquemaComprador', () => {
  it('normaliza os campos válidos', () => {
    expect(
      esquemaComprador.parse({ nome: ' Ana  Souza ', email: ' Ana@Demo.COM ', cpf: '529.982.247-25', telefone: '11988881234' }),
    ).toEqual({ nome: 'Ana  Souza', email: 'ana@demo.com', cpf: '52998224725', telefone: '(11) 98888-1234' });
  });

  it('telefone é opcional', () => {
    expect(esquemaComprador.parse({ nome: 'Ana Souza', email: 'ana@demo.com', cpf: '52998224725', telefone: '' }).telefone).toBeUndefined();
  });

  it('devolve todos os erros de uma vez, por campo', () => {
    const resultado = esquemaComprador.safeParse({ nome: 'Ana', email: 'ana@', cpf: '111.111.111-11', telefone: '1234' });
    expect(erros(resultado)).toEqual({
      nome: 'Informe nome e sobrenome.',
      email: 'Informe um e-mail válido.',
      cpf: 'CPF inválido.',
      telefone: 'Informe o celular ou telefone com DDD.',
    });
  });

  it('limita nome e e-mail ao tamanho das colunas', () => {
    const resultado = esquemaComprador.safeParse({
      nome: `Ana ${'a'.repeat(120)}`,
      email: `${'a'.repeat(195)}@demo.com`,
      cpf: '52998224725',
    });
    expect(erros(resultado)).toEqual({ nome: 'Use até 120 caracteres.', email: 'Use até 200 caracteres.' });
  });
});

describe('esquemaTitular', () => {
  it('só o nome é obrigatório', () => {
    expect(esquemaTitular.parse({ nome: 'Rafael Menezes', email: '', cpf: '' })).toEqual({ nome: 'Rafael Menezes' });
  });

  it('valida os opcionais quando preenchidos', () => {
    expect(erros(esquemaTitular.safeParse({ nome: 'Rafael Menezes', email: 'x', cpf: '123' }))).toEqual({
      email: 'Informe um e-mail válido.',
      cpf: 'CPF inválido.',
    });
  });
});

describe('esquemaCupom', () => {
  const base: CupomPreenchido = { codigo: ' verao10 ', tipo: 'PERCENT', valor: 10 };

  it('põe o código em maiúsculas e aplica os padrões', () => {
    expect(esquemaCupom.parse(base)).toEqual({ codigo: 'VERAO10', tipo: 'PERCENT', valor: 10, escopo: 'ALL', ativo: true });
  });

  it('aceita cupom de valor fixo limitado a um setor do evento', () => {
    const cupom = esquemaCupom.parse({
      codigo: 'PISTA_5',
      tipo: 'FIXED',
      valor: 500,
      eventoId: '01940000-0000-7000-8000-000000000031',
      escopo: 'SECTOR',
      valorDoEscopo: 'pista',
      limiteDeUsos: 50,
      expiraEm: '2027-01-31T23:59:00-03:00',
      ativo: false,
    });
    expect(cupom.escopo).toBe('SECTOR');
    expect(cupom.limiteDeUsos).toBe(50);
  });

  it.each([
    [{ codigo: 'AB' }, { codigo: 'Use de 3 a 30 letras, números, _ ou -.' }],
    [{ codigo: 'VERÃO' }, { codigo: 'Use de 3 a 30 letras, números, _ ou -.' }],
    [{ valor: 0 }, { valor: 'O percentual vai de 1 a 100.' }],
    [{ valor: 101 }, { valor: 'O percentual vai de 1 a 100.' }],
    [{ valor: 2.5 }, { valor: 'Use um número inteiro.' }],
    [{ tipo: 'FIXED', valor: 99 }, { valor: 'O desconto mínimo é R$ 1,00.' }],
    [{ escopo: 'BATCH', valorDoEscopo: '1º lote' }, { escopo: 'Escolha o evento e o tipo, lote ou setor do cupom.' }],
    [{ escopo: 'TICKET_TYPE', eventoId: '01940000-0000-7000-8000-000000000031' }, { escopo: 'Escolha o evento e o tipo, lote ou setor do cupom.' }],
    [{ escopo: 'HALF_PRICE', valorDoEscopo: 'pista' }, { valorDoEscopo: 'Este cupom vale para todos os itens.' }],
    [{ valorDoEscopo: 'x'.repeat(81) }, { valorDoEscopo: 'Use até 80 caracteres.' }],
    [{ eventoId: 'evento-1' }, { eventoId: 'Evento inválido.' }],
    [{ limiteDeUsos: 0 }, { limiteDeUsos: 'O limite precisa ser maior que zero.' }],
    [{ limiteDeUsos: 1.5 }, { limiteDeUsos: 'Use um número inteiro.' }],
    [{ expiraEm: '31/01/2027' }, { expiraEm: 'Data inválida.' }],
  ] as const)('recusa %o', (mudanca, esperado) => {
    expect(erros(esquemaCupom.safeParse({ ...base, ...mudanca }))).toEqual(esperado);
  });
});
