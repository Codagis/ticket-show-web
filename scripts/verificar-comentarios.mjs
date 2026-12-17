import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';

import ts from 'typescript';

const PASTAS_IGNORADAS = new Set(['node_modules', 'dist', '.next', '.turbo', 'storybook-static', 'test-results', 'playwright-report', '.git']);
const ARQUIVOS_IGNORADOS = new Set(['next-env.d.ts']);
const corrigir = process.argv.includes('--remover');

function comentariosDeCodigo(texto, caminho) {
  const tipo = caminho.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const arquivo = ts.createSourceFile(caminho, texto, ts.ScriptTarget.Latest, true, tipo);
  const faixas = new Map();
  const guardar = (lista) => lista?.forEach((faixa) => faixas.set(faixa.pos, faixa));
  const visitar = (no) => {
    guardar(ts.getLeadingCommentRanges(texto, no.getFullStart()));
    guardar(ts.getTrailingCommentRanges(texto, no.getEnd()));
    no.getChildren(arquivo).forEach(visitar);
  };
  visitar(arquivo);
  return [...faixas.values()].map((faixa) => ({ inicio: faixa.pos, fim: faixa.end }));
}

function comentariosDeCss(texto) {
  return [...texto.matchAll(/\/\*[\s\S]*?\*\//g)].map((m) => ({ inicio: m.index, fim: m.index + m[0].length }));
}

function comentariosDeYaml(texto) {
  return [...texto.matchAll(/^[ \t]*#.*$/gm)].map((m) => ({ inicio: m.index, fim: m.index + m[0].length }));
}

function remover(texto, faixas) {
  let resultado = texto;
  for (const { inicio, fim } of [...faixas].sort((a, b) => b.inicio - a.inicio)) {
    const comecoDaLinha = resultado.lastIndexOf('\n', inicio - 1) + 1;
    const fimDaLinha = resultado.indexOf('\n', fim);
    const antes = resultado.slice(comecoDaLinha, inicio);
    const depois = resultado.slice(fim, fimDaLinha === -1 ? resultado.length : fimDaLinha);
    if (!antes.trim() && !depois.trim()) {
      resultado = resultado.slice(0, comecoDaLinha) + resultado.slice(fimDaLinha === -1 ? resultado.length : fimDaLinha + 1);
      continue;
    }
    resultado = resultado.slice(0, inicio).trimEnd() + resultado.slice(fim);
  }
  return resultado.replace(/^\n+/, '');
}

const achados = [];

function andar(dir) {
  for (const nome of readdirSync(dir)) {
    if (PASTAS_IGNORADAS.has(nome) || ARQUIVOS_IGNORADOS.has(nome)) {
      continue;
    }
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) {
      andar(caminho);
      continue;
    }
    const extensao = extname(nome);
    const texto = readFileSync(caminho, 'utf8');
    const faixas = ['.ts', '.tsx', '.mts', '.mjs', '.js'].includes(extensao)
      ? comentariosDeCodigo(texto, caminho)
      : extensao === '.css'
        ? comentariosDeCss(texto)
        : ['.yml', '.yaml'].includes(extensao)
          ? comentariosDeYaml(texto)
          : [];
    if (faixas.length === 0) {
      continue;
    }
    achados.push(...faixas.map(({ inicio }) => `${caminho}:${texto.slice(0, inicio).split('\n').length}`));
    if (corrigir) {
      writeFileSync(caminho, remover(texto, faixas));
    }
  }
}

andar('.');

if (achados.length > 0 && !corrigir) {
  console.error(`Comentários no código (proibidos pelas normas, secção 4):\n${achados.join('\n')}`);
  process.exit(1);
}
console.log(corrigir ? `Removidos ${achados.length} comentários.` : 'Nenhum comentário no código.');
