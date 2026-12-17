// Contrato da API (OpenAPI do ticket-show-ms) → tipos TypeScript.
//   baixar     copia o contrato para openapi/openapi.json. Origem: argumento ou OPENAPI_URL (padrão: API local em
//              http://localhost:8081/v1/openapi.json); aceita URL ou caminho de arquivo
//              (ex.: ../../../ticket-show-ms/target/openapi.json, gerado pelos testes do back).
//   gerar      gera src/gerado/schema.d.ts a partir de openapi/openapi.json.
//   verificar  falha se src/gerado/schema.d.ts não bate com openapi/openapi.json (roda no test/CI).
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import openapiTS, { astToString } from 'openapi-typescript';

const CONTRATO = resolve('openapi/openapi.json');
const TIPOS = resolve('src/gerado/schema.d.ts');
const CABECALHO = '// Gerado por `pnpm --filter @ticketshow/api gerar` a partir de openapi/openapi.json. Não editar à mão.\n\n';

async function gerarTexto() {
  const ast = await openapiTS(new URL(`file://${CONTRATO}`));
  return CABECALHO + astToString(ast);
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
