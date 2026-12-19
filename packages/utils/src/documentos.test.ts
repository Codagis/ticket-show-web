import { describe, expect, it } from 'vitest';

import {
  formatarCnpj,
  formatarCpf,
  formatarTelefone,
  ocultarCpf,
  somenteDigitos,
  validarCnpj,
  validarCpf,
  validarTelefone,
} from './index';

describe('CPF', () => {
  it.each(['529.982.247-25', '52998224725', '111.444.777-35', '123.456.789-09', '00000000191'])('aceita %s', (cpf) => {
    expect(validarCpf(cpf)).toBe(true);
  });

  it.each(['371.552.410-06', '529.982.247-24', '529.982.247-15', '111.111.111-11', '5299822472', '529982247250', ''])('recusa %s', (cpf) => {
    expect(validarCpf(cpf)).toBe(false);
  });

  it.each([
    ['5', '5'],
    ['5299', '529.9'],
    ['5299822', '529.982.2'],
    ['52998224725', '529.982.247-25'],
    ['529.982.247-2599', '529.982.247-25'],
  ])('formata %s enquanto digita', (valor, esperado) => {
    expect(formatarCpf(valor)).toBe(esperado);
  });

  it('oculta o CPF deixando só o miolo (LGPD)', () => {
    expect(ocultarCpf('529.982.247-25')).toBe('***.982.247-**');
    expect(ocultarCpf('123')).toBe('***.***.***-**');
  });
});

describe('CNPJ', () => {
  it.each(['12.345.678/0001-95', '11222333000181', '11.444.777/0001-61'])('aceita %s', (cnpj) => {
    expect(validarCnpj(cnpj)).toBe(true);
  });

  it.each(['12.345.678/0001-90', '11.222.333/0001-82', '00.000.000/0000-00', '1122233300018', ''])('recusa %s', (cnpj) => {
    expect(validarCnpj(cnpj)).toBe(false);
  });

  it.each([
    ['11', '11'],
    ['112', '11.2'],
    ['112223', '11.222.3'],
    ['112223330', '11.222.333/0'],
    ['1122233300018', '11.222.333/0001-8'],
    ['11222333000181', '11.222.333/0001-81'],
    ['1122233300018199', '11.222.333/0001-81'],
  ])('formata %s enquanto digita', (valor, esperado) => {
    expect(formatarCnpj(valor)).toBe(esperado);
  });
});

describe('telefone', () => {
  it.each(['(11) 98888-1234', '11988881234', '(21) 3333-4444', '+55 (11) 98888-1234'.replace('+55 ', '')])('aceita %s', (telefone) => {
    expect(validarTelefone(telefone)).toBe(true);
  });

  it.each(['(11) 8888-12345', '(01) 98888-1234', '(11) 9888-1234', '(11) 1888-1234', '98888-1234', '', '(11) 988881-2345'])(
    'recusa %s',
    (telefone) => {
      expect(validarTelefone(telefone)).toBe(false);
    },
  );

  it.each([
    ['1', '1'],
    ['11', '11'],
    ['119', '(11) 9'],
    ['119888', '(11) 9888'],
    ['1133334444', '(11) 3333-4444'],
    ['11988881234', '(11) 98888-1234'],
    ['1198888123499', '(11) 98888-1234'],
  ])('formata %s enquanto digita', (valor, esperado) => {
    expect(formatarTelefone(valor)).toBe(esperado);
  });

  it('tira tudo que não é dígito', () => {
    expect(somenteDigitos('(11) 98888-1234 ')).toBe('11988881234');
  });
});
