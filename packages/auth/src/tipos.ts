export type Papel = 'participante' | 'organizador' | 'admin';

export type Area =
  | 'dashboard'
  | 'eventos'
  | 'locais'
  | 'participantes'
  | 'cupons'
  | 'checkin'
  | 'financeiro'
  | 'configuracoes';

export interface Usuario {
  id: string;
  email: string;
  nome: string;
  papeis: Papel[];
}

export interface AdaptadorAuth {
  carregar(): Promise<Usuario | null>;
  entrar(retorno?: string): Promise<void>;
  sair(): Promise<void>;
  token(): Promise<string | undefined>;
  observar?(aoMudar: (usuario: Usuario | null) => void): () => void;
}

export type StatusSessao = 'carregando' | 'anonimo' | 'autenticado' | 'erro';

export interface ValorSessao {
  status: StatusSessao;
  usuario: Usuario | null;
  areas: Area[];
  entrar(retorno?: string): Promise<void>;
  sair(): Promise<void>;
  token(): Promise<string | undefined>;
  temPapel(...papeis: Papel[]): boolean;
  temArea(area: Area): boolean;
}

export interface RespostaSessao {
  usuario: Usuario;
  accessToken: string;
  expiraEmSegundos: number;
}
