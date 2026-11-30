import { http } from './client';
import type {
  Avaliacao,
  FiltrosBusca,
  NovoRoteiro,
  Notificacao,
  Pagina,
  Perfil,
  PerfilPublico,
  RespostaAuth,
  Roteiro,
  Seguido,
  Usuario,
} from './types';

export * from './types';
export { ApiError } from './client';

export const authApi = {
  login: (email: string, senha: string) => http.post<RespostaAuth>('/auth/login', { email, senha }),
  registrar: (d: { nome: string; email: string; senha: string; perfil: Exclude<Perfil, 'moderador'> }) =>
    http.post<RespostaAuth>('/users/register', d),
  esqueciSenha: (email: string) => http.post<unknown>('/auth/esqueci-senha', { email }),
  redefinirSenha: (token: string, novaSenha: string) =>
    http.post<unknown>('/auth/redefinir-senha', { token, novaSenha }),
};

export const usersApi = {
  me: () => http.get<Usuario>('/users/me'),
  atualizar: (d: { nome?: string; bio?: string; fotoPerfilUrl?: string }) => http.patch<Usuario>('/users/me', d),
  perfil: (id: string) => http.get<PerfilPublico>(`/users/${id}`),
  roteiros: (id: string, page = 1, limit = 10) => http.get<Pagina<Roteiro>>(`/users/${id}/roteiros`, { page, limit }),
  seguindo: () => http.get<Seguido[]>('/users/me/seguindo'),
  seguir: (id: string) => http.put<void>(`/users/${id}/seguir`),
  deixarDeSeguir: (id: string) => http.delete<void>(`/users/${id}/seguir`),
};

export const roteirosApi = {
  buscar: (f: FiltrosBusca) => http.get<Pagina<Roteiro>>('/roteiros', f as Record<string, string | number>),
  feed: (page = 1, limit = 10) => http.get<Pagina<Roteiro>>('/roteiros/feed', { page, limit }),
  meus: () => http.get<Roteiro[]>('/roteiros/me'),
  obter: (id: string) => http.get<Roteiro>(`/roteiros/${id}`),
  criar: (d: NovoRoteiro) => http.post<Roteiro>('/roteiros', d),
  remover: (id: string) => http.delete<void>(`/roteiros/${id}`),
  duplicar: (id: string) => http.post<Roteiro>(`/roteiros/${id}/duplicar`),
  avaliacoes: (id: string) => http.get<Avaliacao[]>(`/roteiros/${id}/avaliacoes`),
  avaliar: (id: string, nota: number, comentario?: string) =>
    http.post<Avaliacao>(`/roteiros/${id}/avaliacoes`, { nota, comentario: comentario || undefined }),
};

export const favoritosApi = {
  listar: () => http.get<Roteiro[]>('/favoritos'),
  favoritar: (id: string) => http.put<void>(`/roteiros/${id}/favorito`),
  desfavoritar: (id: string) => http.delete<void>(`/roteiros/${id}/favorito`),
};

export const notificacoesApi = {
  listar: () => http.get<Notificacao[]>('/notificacoes'),
  marcarLida: (id: string) => http.patch<Notificacao>(`/notificacoes/${id}/lida`),
};

export const mediaApi = {
  upload: (uri: string, mime = 'image/jpeg') => {
    const form = new FormData();
    const ext = mime.split('/')[1] ?? 'jpg';
    form.append('file', { uri, name: `foto.${ext}`, type: mime } as unknown as Blob);
    return http.upload<{ url: string; mediaId: string; tamanho: number }>('/media/upload', form);
  },
};
