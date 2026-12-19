import type { Papel, Usuario } from '../tipos';

const PAPEIS: readonly Papel[] = ['participante', 'organizador', 'admin'];

export type Claims = Record<string, unknown>;

function texto(valor: unknown): string {
  if (typeof valor === 'string') {
    return valor;
  }
  return '';
}

export function lerClaims(jwt: string): Claims {
  const corpo = jwt.split('.')[1];
  if (!corpo) {
    throw new Error('Token sem corpo.');
  }
  const base64 = corpo.replace(/-/g, '+').replace(/_/g, '/');
  const binario = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
  const bytes = Uint8Array.from(binario, (letra) => letra.charCodeAt(0));
  const claims: unknown = JSON.parse(new TextDecoder().decode(bytes));
  if (typeof claims !== 'object' || claims === null) {
    throw new Error('Token com corpo inválido.');
  }
  return claims as Claims;
}

function papeisDe(claims: Claims): Papel[] {
  const acesso = claims['realm_access'];
  if (typeof acesso !== 'object' || acesso === null) {
    return [];
  }
  const papeis: unknown = (acesso as Claims)['roles'];
  if (!Array.isArray(papeis)) {
    return [];
  }
  return PAPEIS.filter((papel) => papeis.includes(papel));
}

export function usuarioDoToken(accessToken: string): Usuario {
  const claims = lerClaims(accessToken);
  const nomeCompleto = [texto(claims['given_name']), texto(claims['family_name'])].filter(Boolean).join(' ');
  return {
    id: texto(claims['sub']),
    email: texto(claims['email']),
    nome: texto(claims['name']) || nomeCompleto,
    papeis: papeisDe(claims),
  };
}

export function expiracaoDoToken(accessToken: string): number {
  const exp = lerClaims(accessToken)['exp'];
  if (typeof exp !== 'number') {
    return 0;
  }
  return exp * 1000;
}
