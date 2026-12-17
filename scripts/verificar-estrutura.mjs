// Normas do front (docs/NORMAS_DE_DESENVOLVIMENTO.md, secção 2): todo componente e toda página é uma pasta com
// index.tsx (HTML), container.ts (states, funções e lógica) e style.css (CSS). As rotas do Next (app/**/page.tsx)
// só reexportam a página de src/paginas. Uso: pnpm estrutura
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const esperados = ['container.ts', 'index.tsx', 'style.css'];
const problemas = [];
const totais = { componentes: 0, paginas: 0, rotas: 0 };

function conferirPasta(caminho) {
  const arquivos = readdirSync(caminho).sort();
  if (arquivos.join(',') !== esperados.join(',')) {
    problemas.push(`${caminho}: tem [${arquivos.join(', ')}], esperado [${esperados.join(', ')}]`);
    return;
  }
  const index = readFileSync(join(caminho, 'index.tsx'), 'utf8');
  if (!index.includes("from './container'") || !index.includes("import './style.css';")) {
    problemas.push(`${caminho}/index.tsx: precisa importar './container' e './style.css'`);
  }
  if (/\buse(State|Effect|Ref|Reducer|Memo|Callback|Id|Context|Transition)\b/.test(index)) {
    problemas.push(`${caminho}/index.tsx: state e hooks ficam no container.ts`);
  }
  if (readFileSync(join(caminho, 'container.ts'), 'utf8').includes('.css')) {
    problemas.push(`${caminho}/container.ts: CSS fica no style.css`);
  }
}

function conferirTipo(projeto, tipo) {
  const raiz = join(projeto, 'src', tipo);
  if (!existsSync(raiz)) {
    return;
  }
  for (const item of readdirSync(raiz, { withFileTypes: true })) {
    const caminho = join(raiz, item.name);
    if (!item.isDirectory()) {
      problemas.push(`${caminho}: arquivo solto; cada ${tipo === 'paginas' ? 'página' : 'componente'} é uma pasta`);
      continue;
    }
    totais[tipo] += 1;
    conferirPasta(caminho);
  }
}

function conferirRotasDoNext(dir) {
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const caminho = join(dir, item.name);
    if (item.isDirectory()) {
      conferirRotasDoNext(caminho);
      continue;
    }
    if (item.name !== 'page.tsx') {
      continue;
    }
    totais.rotas += 1;
    const linhas = readFileSync(caminho, 'utf8').split('\n').filter((linha) => linha.trim());
    const soReexporta = linhas.every((linha) => /^export \{[^}]+\} from '@\/paginas\/[\w-]+';$/.test(linha.trim()));
    if (!soReexporta) {
      problemas.push(`${caminho}: a rota só reexporta a página (export { default } from '@/paginas/<Nome>';)`);
    }
  }
}

for (const grupo of ['apps', 'packages']) {
  for (const nome of readdirSync(grupo)) {
    const projeto = join(grupo, nome);
    conferirTipo(projeto, 'componentes');
    conferirTipo(projeto, 'paginas');
    const app = join(projeto, 'src', 'app');
    if (existsSync(app)) {
      conferirRotasDoNext(app);
    }
  }
}

if (problemas.length > 0) {
  console.error(problemas.join('\n'));
  process.exit(1);
}
console.log(`Estrutura ok: ${totais.componentes} componentes, ${totais.paginas} páginas, ${totais.rotas} rotas do Next.`);
