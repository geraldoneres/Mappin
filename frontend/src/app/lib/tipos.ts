export type Ponto = { nome: string; lat: number; lng: number };
export type Etapa = { dia: number; atividades: string[]; dicas?: string[]; fotos?: string[]; pontos?: Ponto[] };
export type Roteiro = {
  _id: string;
  titulo: string;
  destino: string;
  duracao: number;
  orcamento: number;
  estilo?: string;
  etapas: Etapa[];
  autorId: string;
  autorNome: string;
  avaliacaoMedia: number;
  totalAvaliacoes: number;
  totalFavoritos: number;
};
export type Pagina<T> = { total: number; page: number; limit: number; resultados: T[] };
export type Usuario = { id: string; nome: string; perfil: 'criador' | 'planejador' | 'moderador' };
export type Perfil = Usuario & {
  email: string;
  bio: string;
  fotoPerfilUrl: string;
  totalSeguidores: number;
  totalSeguindo: number;
  preferencias: { estilos: string[]; orcamentoMedio?: number; destinosInteresse: string[] };
};
// RF-016: perfil público de qualquer usuário (GET /users/:id) — sem e-mail nem preferências
export type PerfilPublico = Usuario & {
  bio: string;
  fotoPerfilUrl: string;
  totalSeguidores: number;
  totalRoteirosPublicados: number;
  ehDono: boolean;
  seguindo: boolean;
};
export type Notificacao = { _id: string; tipo: string; titulo: string; corpo: string; roteiroId?: string; lida: boolean; createdAt: string };
export type Denuncia = {
  _id: string; roteiroId: string; motivo: string; descricao?: string;
  status: 'pendente' | 'procedente' | 'improcedente'; createdAt: string;
};
