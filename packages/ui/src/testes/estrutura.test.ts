import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const raiz = resolve(process.cwd(), 'src/componentes');
const pastas = readdirSync(raiz, { withFileTypes: true });

describe('estrutura dos componentes: pasta com index.tsx, container.ts e style.css', () => {
  it('só há pastas dentro de componentes', () => {
    expect(pastas.filter((item) => !item.isDirectory()).map((item) => item.name)).toEqual([]);
  });

  for (const pasta of pastas.filter((item) => item.isDirectory())) {
    describe(pasta.name, () => {
      const dir = join(raiz, pasta.name);

      it('tem exatamente os 3 arquivos', () => {
        expect(readdirSync(dir).sort()).toEqual(['container.ts', 'index.tsx', 'style.css']);
      });

      it('index.tsx importa o próprio container e style.css e não declara state', () => {
        const index = readFileSync(join(dir, 'index.tsx'), 'utf8');
        expect(index).toContain("from './container'");
        expect(index).toContain("import './style.css';");
        expect(index).not.toMatch(/\buse(State|Effect|Ref|Reducer|Memo|Callback|Id)\b/);
      });

      it('container.ts não importa CSS (JSX num .ts o próprio TypeScript recusa)', () => {
        const container = readFileSync(join(dir, 'container.ts'), 'utf8');
        expect(container).not.toContain('.css');
      });
    });
  }
});
