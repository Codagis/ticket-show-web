import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import openapiTS, { astToString } from 'openapi-typescript';
import ts from 'typescript';

const CONTRATO = resolve('openapi/openapi.json');
const TIPOS = resolve('src/gerado/schema.d.ts');

async function gerarTexto() {
  const ast = await openapiTS(new URL(`file://${CONTRATO}`));
  const fonte = ts.createSourceFile('schema.d.ts', astToString(ast), ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
  return ts.createPrinter({ removeComments: true }).printFile(fonte);
}

async function baixar(origem) {
  const texto = /^https?:\/\//.test(origem) ? await (await fetch(origem)).text() : readFileSync(resolve(origem), 'utf8');
  const contrato = JSON.parse(texto);
  if (!contrato.openapi || !contrato.paths) {
    throw new Error(`${origem} não parece um documento OpenAPI.`);
  }
  writeFileSync(CONTRATO, `${JSON.stringify(contrato, null, 2)}\n`);
  console.log(`Contrato atualizado a partir de ${origem}: ${Object.keys(contrato.paths).length} rotas.`);
}

const [comando, argumento] = process.argv.slice(2);
if (comando === 'baixar') {
  await baixar(argumento ?? process.env.OPENAPI_URL ?? 'http://localhost:8081/v1/openapi.json');
}
if (comando === 'gerar') {
  writeFileSync(TIPOS, await gerarTexto());
  console.log('Tipos gerados em src/gerado/schema.d.ts.');
}
if (comando === 'verificar') {
  if (readFileSync(TIPOS, 'utf8') !== (await gerarTexto())) {
    console.error('src/gerado/schema.d.ts está desatualizado: rode `pnpm --filter @ticketshow/api gerar`.');
    process.exit(1);
  }
  console.log('Tipos gerados em dia com o contrato.');
}
if (!['baixar', 'gerar', 'verificar'].includes(comando)) {
  console.error('Uso: node scripts/contrato.mjs baixar [url|arquivo] | gerar | verificar');
  process.exit(1);
}
