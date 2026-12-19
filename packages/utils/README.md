# @ticketshow/utils

Funções comuns sem React, em pt-BR (RNF-15). `pnpm test` roda com cobertura e falha abaixo de 100%.

| Módulo | Funções |
|---|---|
| Dinheiro (centavos inteiros, §5.4) | `formatarCentavos(123456)` → `R$ 1.234,56`; `lerReais('R$ 1.234,56')` → `123456` (aceita `1234,5`, `1.234`, `12`; erro `RangeError` no resto) |
| Datas no fuso do evento (§5.8, `date-fns-tz`) | `formatarData(iso, formato?, fuso?)` com `data`, `hora`, `diaMes`, `dataHora` (padrão, «19/12/2026 às 21:00»), `curto` («Sáb, 19/12 · 21h00»), `porExtenso` («Sábado, 19 de dezembro de 2026 · 21:00»); `paraCampoDataHora` e `deCampoDataHora` para `<input type="datetime-local">` (o valor do campo está no fuso do evento; a API recebe ISO em UTC). `FUSO_PADRAO = 'America/Sao_Paulo'` |
| Documentos | `validarCpf`, `validarCnpj` (14 dígitos), `validarTelefone` (DDD + 8 dígitos fixo ou 9 dígitos celular), `formatarCpf`, `formatarCnpj`, `formatarTelefone` (máscara enquanto digita), `ocultarCpf` (`***.982.247-**`, para telas que não podem mostrar o CPF inteiro), `somenteDigitos` |
| Texto | `normalizarTexto` (sem acento, minúsculas, espaços juntos; para busca), `gerarSlug` |
| Schemas Zod | `esquemaComprador` (nome e sobrenome, e-mail, CPF obrigatórios; telefone opcional), `esquemaTitular` (só o nome obrigatório), `esquemaCupom` (§6.15); e os campos soltos `campoNome`, `campoEmail`, `campoCpf`, `campoTelefone` |

Os schemas normalizam o que a API guarda: e-mail em minúsculas, CPF só com dígitos, telefone com máscara,
código do cupom em maiúsculas. Campo opcional vazio (`''`) vira `undefined`. As mensagens de erro são as das telas
e saem todas de uma vez (`safeParse(...).error.issues`, uma por campo em `path`). O cupom usa os valores do banco:
`tipo` `PERCENT` (1–100) ou `FIXED` (centavos, mínimo 100) e `escopo` `ALL`, `FULL_PRICE`, `HALF_PRICE`,
`TICKET_TYPE`, `BATCH`, `SECTOR` (os três últimos exigem `eventoId` e `valorDoEscopo`).
