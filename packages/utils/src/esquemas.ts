import { z } from 'zod';

import { formatarTelefone, somenteDigitos, validarCpf, validarTelefone } from './documentos';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ESCOPOS_COM_EVENTO = ['TICKET_TYPE', 'BATCH', 'SECTOR'] as const;

function opcional<T extends z.ZodType>(campo: T) {
  return z.preprocess((valor) => {
    if (typeof valor === 'string' && valor.trim() === '') {
      return undefined;
    }
    return valor;
  }, campo.optional());
}

export const campoNome = z
  .string()
  .trim()
  .max(120, 'Use até 120 caracteres.')
  .refine((valor) => valor.split(/\s+/).filter(Boolean).length >= 2, 'Informe nome e sobrenome.');

export const campoEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(200, 'Use até 200 caracteres.')
  .refine((valor) => EMAIL.test(valor), 'Informe um e-mail válido.');

export const campoCpf = z.string().transform(somenteDigitos).refine(validarCpf, 'CPF inválido.');

export const campoTelefone = z
  .string()
  .trim()
  .refine(validarTelefone, 'Informe o celular ou telefone com DDD.')
  .transform(formatarTelefone);

export const esquemaTitular = z.object({
  nome: campoNome,
  email: opcional(campoEmail),
  cpf: opcional(campoCpf),
  telefone: opcional(campoTelefone),
});

export const esquemaComprador = z.object({
  nome: campoNome,
  email: campoEmail,
  cpf: campoCpf,
  telefone: opcional(campoTelefone),
});

export const esquemaCupom = z
  .object({
    codigo: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,30}$/, 'Use de 3 a 30 letras, números, _ ou -.'),
    tipo: z.enum(['PERCENT', 'FIXED']),
    valor: z.number().int('Use um número inteiro.'),
    eventoId: opcional(z.uuid('Evento inválido.')),
    escopo: z.enum(['ALL', 'FULL_PRICE', 'HALF_PRICE', ...ESCOPOS_COM_EVENTO]).default('ALL'),
    valorDoEscopo: opcional(z.string().trim().max(80, 'Use até 80 caracteres.')),
    limiteDeUsos: opcional(z.number().int('Use um número inteiro.').positive('O limite precisa ser maior que zero.')),
    expiraEm: opcional(z.iso.datetime({ offset: true, error: 'Data inválida.' })),
    ativo: z.boolean().default(true),
  })
  .superRefine((cupom, contexto) => {
    if (cupom.tipo === 'PERCENT' && (cupom.valor < 1 || cupom.valor > 100)) {
      contexto.addIssue({ code: 'custom', path: ['valor'], message: 'O percentual vai de 1 a 100.' });
    }
    if (cupom.tipo === 'FIXED' && cupom.valor < 100) {
      contexto.addIssue({ code: 'custom', path: ['valor'], message: 'O desconto mínimo é R$ 1,00.' });
    }
    const precisaDeEvento = (ESCOPOS_COM_EVENTO as readonly string[]).includes(cupom.escopo);
    if (precisaDeEvento && (!cupom.eventoId || !cupom.valorDoEscopo)) {
      contexto.addIssue({
        code: 'custom',
        path: ['escopo'],
        message: 'Escolha o evento e o tipo, lote ou setor do cupom.',
      });
    }
    if (!precisaDeEvento && cupom.valorDoEscopo) {
      contexto.addIssue({ code: 'custom', path: ['valorDoEscopo'], message: 'Este cupom vale para todos os itens.' });
    }
  });

export type Titular = z.infer<typeof esquemaTitular>;
export type Comprador = z.infer<typeof esquemaComprador>;
export type Cupom = z.infer<typeof esquemaCupom>;
export type CupomPreenchido = z.input<typeof esquemaCupom>;
