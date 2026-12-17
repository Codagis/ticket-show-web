// Regra do front: todo componente é uma pasta com index.tsx (HTML), container.ts (states, funções e lógica) e
// style.css (CSS). Confere todas as pastas src/componentes/* de apps e pacotes. Uso: pnpm estrutura
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const esperados = ['container.ts', 'index.tsx', 'style.css'];
const problemas = [];
let total = 0;

for (const grupo of ['apps', 'packages']) {
  for (const projeto of readdirSync(grupo)) {
    const raiz = join(grupo, projeto, 'src', 'componentes');
    if (!existsSync(raiz)) {
      continue;
    }
    for (const item of readdirSync(raiz, { withFileTypes: true })) {
      const caminho = join(raiz, item.name);
      if (!item.isDirectory()) {
        problemas.push(`${caminho}: arquivo solto; cada componente é uma pasta`);
        continue;
      }
      total += 1;
      const arquivos = readdirSync(caminho).sort();
      if (arquivos.join(',') !== esperados.join(',')) {
        problemas.push(`${caminho}: tem [${arquivos.join(', ')}], esperado [${esperados.join(', ')}]`);
        continue;
      }
      const index = readFileSync(join(caminho, 'index.tsx'), 'utf8');
      if (!index.includes("from './container'") || !index.includes("import './style.css';")) {
        problemas.push(`${caminho}/index.tsx: precisa importar './container' e './style.css'`);
      }
      if (/\buse(State|Effect|Ref|Reducer|Memo|Callback|Id)\b/.test(index)) {
        problemas.push(`${caminho}/index.tsx: state e hooks ficam no container.ts`);
      }
      if (readFileSync(join(caminho, 'container.ts'), 'utf8').includes('.css')) {
        problemas.push(`${caminho}/container.ts: CSS fica no style.css`);
      }
    }
  }
}

if (problemas.length > 0) {
  console.error(problemas.join('\n'));
  process.exit(1);
}
console.log(`Estrutura ok: ${total} componentes.`);
