export type {
  AdaptadorAuth,
  Area,
  Papel,
  RespostaSessao,
  StatusSessao,
  Usuario,
  ValorSessao,
} from './tipos';
export { AuthProvider, type AuthProviderProps } from './componentes/AuthProvider';
export { RequireRole, type RequireRoleProps } from './componentes/RequireRole';
export { RequireArea, type RequireAreaProps } from './componentes/RequireArea';
export { useSession } from './logica/useSession';
export { validarRetorno, type OpcoesRetorno } from './logica/retorno';
export { criarAdaptadorSpa, type AdaptadorSpa, type ConfigSpa, type NavegadoresSpa } from './adaptadores/spa';
export { criarAdaptadorBff, type ConfigBff } from './adaptadores/bff';
