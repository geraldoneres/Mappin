export type Perfil = 'criador' | 'planejador' | 'moderador';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  perfil: Perfil;
  bio?: string;
  fotoPerfilUrl?: string;
  totalSeguidores?: number;
  totalSeguindo?: number;
}

export interface RespostaAuth {
  token: string;
  user: Pick<Usuario, 'id' | 'nome' | 'email' | 'perfil'>;
}

export interface Ponto {
  nome: string;
  lat: number;
  lng: number;
}

export interface Etapa {
  dia: number;
  atividades: string[];
  dicas?: string[];
  fotos?: string[];
  pontos?: Ponto[];
}

export interface Roteiro {
  _id: string;
  titulo: string;
  destino: string;
  duracao: number;
  orcamento: number;
  estilo?: string;
  etapas?: Etapa[];
  autorId: string;
  autorNome: string;
  avaliacaoMedia: number;
  totalAvaliacoes: number;
  totalFavoritos: number;
}

export interface Pagina<T> {
  total: number;
  page: number;
  limit: number;
  resultados: T[];
}

export interface Avaliacao {
  _id: string;
  usuarioId: string;
  usuarioNome: string;
  nota: number;
  comentario?: string;
  createdAt: string;
}

export interface Notificacao {
  _id: string;
  tipo: string;
  titulo: string;
  corpo: string;
  roteiroId?: string;
  lida: boolean;
  createdAt: string;
}

export interface PerfilPublico {
  id?: string;
  _id?: string;
  nome: string;
  perfil: Perfil;
  bio?: string;
  fotoPerfilUrl?: string;
  totalSeguidores?: number;
  roteirosPublicados?: number;
  ehDono?: boolean;
  seguindo?: boolean;
}

export interface Seguido {
  id: string;
  nome: string;
  perfil: Perfil;
  totalSeguidores: number;
}

export interface FiltrosBusca {
  q?: string;
  destino?: string;
  estilo?: string;
  duracao?: number;
  orcamentoMax?: number;
  ordenar?: 'recentes' | 'avaliacao';
  page?: number;
  limit?: number;
}

export interface NovoRoteiro {
  titulo: string;
  destino: string;
  duracao: number;
  orcamento: number;
  estilo?: string;
  etapas: Etapa[];
}
