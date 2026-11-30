'use client';
import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import * as Avatar from '@radix-ui/react-avatar';
import { ChevronLeft, ChevronRight, Pencil, UserMinus, UserPlus } from 'lucide-react';
import { api } from '../../lib/api';
import type { Pagina, PerfilPublico, Roteiro, Usuario } from '../../lib/tipos';
import CartaoRoteiro from '../../components/CartaoRoteiro';
import { Button } from '../../components/ui/Button';
import { Alert, Badge, Card } from '../../components/ui/Card';

// RF-016: perfil público de um usuário (acessível sem login)
export default function PerfilPublicoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [perfil, setPerfil] = useState<PerfilPublico | null>(null);
  const [roteiros, setRoteiros] = useState<Pagina<Roteiro> | null>(null);
  const [page, setPage] = useState(1);
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');
  const [logado, setLogado] = useState<Usuario | null>(null);

  const carregarPerfil = useCallback(() => {
    api<PerfilPublico>(`/users/${id}`).then(setPerfil).catch((e) => setErro((e as Error).message));
  }, [id]);

  useEffect(() => {
    const salvo = localStorage.getItem('usuario');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (salvo) setLogado(JSON.parse(salvo));
    carregarPerfil();
  }, [carregarPerfil]);

  useEffect(() => {
    api<Pagina<Roteiro>>(`/users/${id}/roteiros?page=${page}&limit=9`)
      .then(setRoteiros).catch((e) => setErro((e as Error).message));
  }, [id, page]);

  async function alternarSeguir() {
    if (!perfil) return;
    if (!logado) return router.push('/login');
    try {
      await api(`/users/${id}/seguir`, { method: perfil.seguindo ? 'DELETE' : 'PUT' });
      setMsg(perfil.seguindo ? `Você deixou de seguir ${perfil.nome}.` : `Você segue ${perfil.nome}.`);
      carregarPerfil(); // recarrega para atualizar o contador de seguidores
    } catch (e) {
      setMsg((e as Error).message);
    }
  }

  if (erro && !perfil) {
    return <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8"><Alert>{erro}</Alert></main>;
  }
  if (!perfil) return <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">Carregando...</main>;

  const totalPaginas = roteiros ? Math.max(1, Math.ceil(roteiros.total / roteiros.limit)) : 1;
  const podeSeguir = !perfil.ehDono && perfil.perfil === 'criador' && logado?.perfil !== 'moderador';

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar.Root className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-2xl font-semibold text-accent-foreground">
          {perfil.fotoPerfilUrl && <Avatar.Image src={perfil.fotoPerfilUrl} alt={`Foto de ${perfil.nome}`} className="size-full object-cover" />}
          <Avatar.Fallback>{perfil.nome.charAt(0).toUpperCase()}</Avatar.Fallback>
        </Avatar.Root>

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{perfil.nome}</h1>
            <Badge className="capitalize">{perfil.perfil}</Badge>
          </div>
          {perfil.bio && <p className="mt-2 text-sm">{perfil.bio}</p>}
          <p className="mt-2 text-sm text-muted-foreground">
            {perfil.totalSeguidores} {perfil.totalSeguidores === 1 ? 'seguidor' : 'seguidores'} · {perfil.totalRoteirosPublicados} {perfil.totalRoteirosPublicados === 1 ? 'roteiro publicado' : 'roteiros publicados'}
          </p>
        </div>

        {perfil.ehDono && (
          <Button asChild variant="outline"><Link href="/perfil"><Pencil size={16} /> Editar perfil</Link></Button>
        )}
        {podeSeguir && (
          <Button variant={perfil.seguindo ? 'outline' : 'primary'} onClick={alternarSeguir}>
            {perfil.seguindo ? <><UserMinus size={16} /> Deixar de seguir</> : <><UserPlus size={16} /> Seguir</>}
          </Button>
        )}
      </Card>

      {msg && <div className="mt-4"><Alert tipo="info">{msg}</Alert></div>}
      {erro && <div className="mt-4"><Alert>{erro}</Alert></div>}

      <h2 className="mb-4 mt-8 text-xl font-semibold">Roteiros publicados</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {roteiros?.resultados.map((r) => <CartaoRoteiro key={r._id} r={r} />)}
      </div>
      {roteiros?.resultados.length === 0 && (
        <p className="py-12 text-center text-muted-foreground">Este usuário ainda não publicou roteiros.</p>
      )}
      {roteiros && roteiros.total > roteiros.limit && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /> Anterior</Button>
          <span className="text-sm text-muted-foreground">{page} / {totalPaginas}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPaginas} onClick={() => setPage(page + 1)}>Próxima <ChevronRight size={16} /></Button>
        </div>
      )}
    </main>
  );
}
