# @ticketshow/auth

Login OIDC com o Keycloak (realm `ticket-show`, RNF-16), por Authorization Code + PKCE S256 (RNF-14). Nenhum
token vai para `localStorage` nem `sessionStorage`.

## Dois modos

| App | Modo | Onde fica o token | Recarregar a página |
|---|---|---|---|
| `organizador`, `admin` (Vite) | `criarAdaptadorSpa` (`oidc-client-ts`) | memória da aba | login silencioso (`prompt=none` num iframe em `/auth/silencioso`) usando a sessão do Keycloak |
| `cliente` (Next) | `criarAdaptadorBff` + `@ticketshow/auth/servidor` | cookie httpOnly cifrado (AES-GCM) no servidor; o navegador só recebe o access token em memória | o cookie continua válido (30 min sem uso, renovado a cada leitura de `/auth/sessao`) |

O access token dura 5 min e é renovado sozinho: na SPA, pelo refresh token em memória; no `cliente`, pelo
servidor quando `/auth/sessao` é lido com menos de 1 min de validade.

## Uso numa SPA

```tsx
import { AuthProvider, RequireRole, criarAdaptadorSpa } from '@ticketshow/auth';

const auth = criarAdaptadorSpa({ autoridade: 'http://localhost:8181/realms/ticket-show', clientId: 'ticket-show-organizador' });

void auth.iniciar().then((montar) => {
  if (montar) {
    createRoot(raiz).render(
      <AuthProvider adaptador={auth}>
        <RequireRole papeis={['organizador']}>…</RequireRole>
      </AuthProvider>,
    );
  }
});
```

`iniciar()` trata o retorno do Keycloak antes de montar o app: em `/auth/callback` troca o código e volta para a
página pedida; em `/auth/silencioso` (dentro do iframe) só entrega a resposta e devolve `false`.

## Uso no `cliente` (Next)

- `src/auth/servidor.ts` cria `criarAuthServidor(...)` com as variáveis de `apps/cliente/.env.example`
  (`AUTH_SEGREDO` com 32+ caracteres aleatórios; trocar o segredo derruba todas as sessões).
- Rotas: `GET /auth/entrar?returnTo=/caminho[&acao=cadastro]`, `GET /auth/callback`, `GET /auth/sessao`
  (`200 { usuario, accessToken, expiraEmSegundos }` ou `401 { code: "AUTH_NAO_AUTENTICADO" }`) e `POST /auth/sair`.
- Em Server Component ou rota: `auth.lerSessao(cabecalhoCookie)` devolve `{ usuario, accessToken, expirado }`.
- Cookies: `ts_login` (10 min, pedido de login com `state` e verificador PKCE) e `ts_sessao.0..3` (sessão dividida
  em pedaços de até 3,8 KB). Todos `HttpOnly; SameSite=Lax; Path=/` e `Secure` quando a origem é https.

## Hooks e componentes

- `useSession()`: `{ status, usuario, areas, entrar(retorno?), sair(), token(), temPapel(...papeis), temArea(area) }`.
  `status` é `carregando`, `anonimo`, `autenticado` ou `erro`.
- `<RequireRole papeis={['admin']}>`: sem login, mostra «Entrando…» e manda para o Keycloak guardando a página
  atual; sem o papel, «Você não tem acesso a esta página.»; erro no login, «Não foi possível entrar. Tente de
  novo.» com o botão «Tentar de novo». `carregando` e `semPermissao` trocam esses textos.
- `<RequireArea area="financeiro">`: organizador com a área liberada na equipe (§3.1 das regras). As áreas vêm
  de `carregarAreas(token)` no `AuthProvider`, que o app liga ao `GET /me` quando ele existir (T-01.01).
- Papéis: `participante`, `organizador`, `admin` (de `realm_access.roles`). Áreas: `dashboard`, `eventos`, `locais`,
  `participantes`, `cupons`, `checkin`, `financeiro`, `configuracoes`.

## Segurança

- `validarRetorno` só aceita caminho do próprio site ou URL de um domínio em `dominiosPermitidos`
  (`AUTH_DOMINIOS_PERMITIDOS`, `VITE_DOMINIOS_PERMITIDOS`); o resto vira `/`.
- Logout global: `sair()` chama o `end_session` do Keycloak com `id_token_hint`, o que encerra a sessão em todos os
  apps. No `cliente` é `POST`, para nenhum link ou prefetch deslogar ninguém.
- Os tokens não são validados por assinatura no navegador: quem valida é a API (resource server, RNF-17).
