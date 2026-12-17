import type { ComponentType } from 'react';
import axe from 'axe-core';
import { composeStories } from '@storybook/react-vite';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

type ModuloDeStories = Parameters<typeof composeStories>[0];

const modulos = import.meta.glob<ModuloDeStories>('../../stories/*.stories.tsx', { eager: true });
const componentes = Object.keys(import.meta.glob('../componentes/*/index.tsx')).map((arquivo) => arquivo.split('/')[2] ?? '');

const regras = {
  'color-contrast': { enabled: false },
  region: { enabled: false },
};

function descrever(violacoes: axe.Result[]): string {
  return violacoes.map((v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.html).join(' | ')}`).join('\n');
}

describe('acessibilidade (axe) de todas as stories', () => {
  it('cada componente tem stories', () => {
    const semStory = componentes.filter((nome) => !modulos[`../../stories/${nome}.stories.tsx`]);
    expect(semStory).toEqual([]);
  });

  for (const [arquivo, modulo] of Object.entries(modulos)) {
    const stories = composeStories(modulo) as Record<string, ComponentType>;
    for (const [nome, Story] of Object.entries(stories)) {
      it(`${arquivo.replace('../../stories/', '')} › ${nome}`, async () => {
        const { container } = render(<Story />);
        const resultado = await axe.run(container, { rules: regras });
        expect(descrever(resultado.violations)).toBe('');
      });
    }
  }
});
