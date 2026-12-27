import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { expect, test, type Page } from '@playwright/test';
import type { AxeResults, Result } from 'axe-core';

const fonteDoAxe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const criteriosWcag = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

export const larguras = [
  { nome: 'celular', width: 360, height: 780 },
  { nome: 'tablet', width: 768, height: 1024 },
  { nome: 'computador', width: 1280, height: 800 },
];

function descrever(violacoes: Result[]): string {
  return violacoes.map((v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`).join('\n');
}

export async function violacoesDoAxe(page: Page): Promise<string> {
  await page.addScriptTag({ content: fonteDoAxe });
  const resultado = await page.evaluate(
    (tags) => (window as unknown as { axe: { run: (alvo: Document, opcoes: object) => Promise<AxeResults> } }).axe.run(document, { runOnly: { type: 'tag', values: tags } }),
    criteriosWcag,
  );
  return descrever(resultado.violations);
}

export async function temRolagemHorizontal(page: Page): Promise<boolean> {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
}

export function testarAcessibilidade(caminho: string) {
  test.describe(`acessibilidade de ${caminho}`, () => {
    for (const largura of larguras) {
      test(`sem violações WCAG 2.2 AA (axe) e sem rolagem horizontal no ${largura.nome} (${String(largura.width)} px)`, async ({ page }) => {
        await page.setViewportSize({ width: largura.width, height: largura.height });
        await page.goto(caminho);
        await page.waitForLoadState('networkidle');
        expect(await violacoesDoAxe(page)).toBe('');
        expect(await temRolagemHorizontal(page)).toBe(false);
      });
    }

    test('o primeiro Tab cai num elemento com contorno de foco visível', async ({ page }) => {
      await page.goto(caminho);
      await page.waitForLoadState('networkidle');
      await page.keyboard.press('Tab');
      const contorno = await page.evaluate(() => {
        const ativo = document.activeElement;
        if (!ativo || ativo === document.body) {
          return 'sem-focaveis';
        }
        return getComputedStyle(ativo).outlineStyle;
      });
      expect(contorno).not.toBe('none');
    });

    test('com movimento reduzido, animações e transições ficam desligadas', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(caminho);
      const duracao = await page.evaluate(() => {
        const amostra = document.createElement('div');
        amostra.style.transition = 'opacity 1s';
        amostra.style.animation = 'qualquer 1s infinite';
        document.body.append(amostra);
        const estilo = getComputedStyle(amostra);
        return { transicao: estilo.transitionDuration, animacao: estilo.animationDuration, repeticoes: estilo.animationIterationCount };
      });
      expect(Number.parseFloat(duracao.transicao)).toBeLessThan(0.001);
      expect(Number.parseFloat(duracao.animacao)).toBeLessThan(0.001);
      expect(duracao.repeticoes).toBe('1');
    });
  });
}
