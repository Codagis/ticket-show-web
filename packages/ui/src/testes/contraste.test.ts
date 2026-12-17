import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(process.cwd(), '../config/tailwind.css'), 'utf8');

function token(nome: string): string {
  const achado = new RegExp(`--color-${nome}:\\s*(#[0-9a-fA-F]{6})`).exec(css);
  if (!achado?.[1]) {
    throw new Error(`Token --color-${nome} não encontrado`);
  }
  return achado[1];
}

function luminancia(hex: string): number {
  const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = canais.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return ((claro ?? 0) + 0.05) / ((escuro ?? 0) + 0.05);
}

const TEXTO_AA = 4.5;
const ELEMENTO_AA = 3;

const textos: [string, string][] = [
  ['ink', 'surface'],
  ['ink', 'page'],
  ['ink', 'soft'],
  ['ink-soft', 'surface'],
  ['ink-soft', 'soft'],
  ['muted', 'surface'],
  ['muted', 'page'],
  ['muted', 'soft'],
  ['accent', 'surface'],
  ['surface', 'accent'],
  ['surface', 'ink'],
  ['danger', 'surface'],
  ['danger', 'danger-bg'],
  ['success', 'success-bg'],
  ['warning', 'warning-bg'],
  ['info', 'info-bg'],
  ['purple', 'purple-bg'],
];

const elementos: [string, string][] = [
  ['input', 'surface'],
  ['input', 'page'],
  ['accent', 'surface'],
];

describe('contraste AA dos tokens', () => {
  it.each(textos)('texto %s sobre %s ≥ 4,5:1', (frente, fundo) => {
    expect(contraste(token(frente), token(fundo))).toBeGreaterThanOrEqual(TEXTO_AA);
  });

  it.each(elementos)('borda/controle %s sobre %s ≥ 3:1', (frente, fundo) => {
    expect(contraste(token(frente), token(fundo))).toBeGreaterThanOrEqual(ELEMENTO_AA);
  });

  it('cores fixas do Pager escuro também passam', () => {
    expect(contraste('#A9A9B6', '#16161A')).toBeGreaterThanOrEqual(TEXTO_AA);
    expect(contraste('#FFFFFF', '#2A2A31')).toBeGreaterThanOrEqual(TEXTO_AA);
    expect(contraste('#FFFFFF', '#4A66FA')).toBeGreaterThanOrEqual(TEXTO_AA);
  });
});
