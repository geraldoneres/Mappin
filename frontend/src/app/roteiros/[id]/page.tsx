'use client';
import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Calendar, Copy, Heart, HeartOff, Lightbulb, MapPin, Pencil, Trash2, UserMinus, UserPlus, Wallet } from 'lucide-react';
import { api } from '../../lib/api';
import type { Roteiro, Usuario } from '../../lib/tipos';
import { Button } from '../../components/ui/Button';
import { Field, Textarea } from '../../components/ui/Field';
import { Alert, Badge, Card } from '../../components/ui/Card';
import { Select } from '../../components/ui/Select';
import { Estrelas } from '../../components/ui/Estrelas';
import { Confirmacao } from '../../components/ui/Dialog';
import { capa } from '../../lib/capa';
import Denunciar from '../../components/Denunciar';

type Avaliacao = { _id: string; nota: number; comentario?: string; usuarioNome?: string };

export default function DetalheRoteiro() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [r, setR] = useState<Roteiro | null>(null);
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([]);
  const [nota, setNota] = useState('5');
  const [comentario, setComentario] = useState('');
  const [msg, setMsg] = useState('');
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  const carregar = useCallback(async () => {
    try {
      setR(await api<Roteiro>(`/roteiros/${id}`));
      const a = await api<Avaliacao[] | { resultados: Avaliacao[] }>(`/roteiros/${id}/avaliacoes`);
      setAvaliacoes(Array.isArray(a) ? a : a.resultados);
    } catch (e) {
      setMsg((e as Error).message);
    }
  }, [id]);

  useEffect(() => {
    const salvo = localStorage.getItem('usuario');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (salvo) setUsuario(JSON.parse(salvo));
    carregar();
  }, [carregar]);

  async function acao(fn: () => Promise<unknown>, ok: string) {
    try {
      await fn();
      setMsg(ok);
      await carregar();
    } catch (e) {
      setMsg((e as Error).message);
    }
  }

  async function duplicar() {
    try {
      const novo = await api<Roteiro>(`/roteiros/${id}/duplicar`, { method: 'POST' });
      router.push(`/roteiros/${novo._id}`);
    } catch (e) {
      setMsg((e as Error).message);
    }
  }

  async function remover() {
    try {
      await api(`/roteiros/${id}`, { method: 'DELETE' });
      router.push('/');
    } catch (e) {
      setMsg((e as Error).message);
    }
  }

  if (!r) return <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">{msg ? <Alert>{msg}</Alert> : 'Carregando...'}</main>;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <header>
        <div className="mb-6 flex h-40 items-end rounded-3xl p-6 text-white" style={{ background: capa(r.destino) }}>
          <p className="flex items-center gap-2 text-lg font-semibold"><MapPin size={18} /> {r.destino}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-4xl font-semibold tracking-tight">{r.titulo}</h1>
          {r.estilo && <Badge className="capitalize">{r.estilo}</Badge>}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1"><Calendar size={14} /> {r.duracao} dias</span>
          <span className="flex items-center gap-1"><Wallet size={14} /> R$ {r.orcamento}</span>
          <span>por <Link href={`/usuarios/${r.autorId}`} className="font-medium text-foreground hover:text-primary hover:underline">{r.autorNome}</Link></span>
          <Estrelas media={r.avaliacaoMedia} total={r.totalAvaliacoes} />
          <span className="flex items-center gap-1"><Heart size={14} /> {r.totalFavoritos}</span>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => acao(() => api(`/roteiros/${id}/favorito`, { method: 'PUT' }), 'Adicionado aos favoritos.')}>
            <Heart size={16} /> Favoritar
          </Button>
          <Button variant="ghost" onClick={() => acao(() => api(`/roteiros/${id}/favorito`, { method: 'DELETE' }), 'Removido dos favoritos.')}>
            <HeartOff size={16} /> Desfavoritar
          </Button>
          <Confirmacao
            gatilho={<Button variant="outline"><Copy size={16} /> Duplicar</Button>}
            titulo="Duplicar roteiro?"
            descricao="Uma cópia será criada na sua conta e você poderá adaptá-la."
            confirmar="Duplicar"
            onConfirmar={duplicar}
          />
          {usuario && usuario.id === r.autorId && (
            <Button asChild variant="outline"><Link href={`/roteiros/${id}/editar`}><Pencil size={16} /> Editar</Link></Button>
          )}
          {usuario && (usuario.id === r.autorId || usuario.perfil === 'moderador') && (
            <Confirmacao
              gatilho={<Button variant="destructive"><Trash2 size={16} /> Excluir</Button>}
              titulo="Excluir roteiro?"
              descricao="O roteiro deixará de ser exibido. Esta ação não pode ser desfeita."
              confirmar="Excluir"
              onConfirmar={remover}
            />
          )}
          {usuario && usuario.perfil !== 'moderador' && usuario.id !== r.autorId && (
            <Denunciar roteiroId={id} aoEnviar={setMsg} />
          )}
        </div>
        {usuario && usuario.id !== r.autorId && usuario.perfil !== 'moderador' && (
          <div className="mt-2 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => acao(() => api(`/users/${r.autorId}/seguir`, { method: 'PUT' }), `Você segue ${r.autorNome}.`)}>
              <UserPlus size={16} /> Seguir autor
            </Button>
            <Button variant="ghost" size="sm" onClick={() => acao(() => api(`/users/${r.autorId}/seguir`, { method: 'DELETE' }), `Você deixou de seguir ${r.autorNome}.`)}>
              <UserMinus size={16} /> Deixar de seguir
            </Button>
          </div>
        )}
        {msg && <div className="mt-4"><Alert tipo="info">{msg}</Alert></div>}
      </header>

      <section className="mt-8 flex flex-col gap-4">
        {r.etapas.map((e) => (
          <Card key={e.dia}>
            <h2 className="mb-3 flex items-center gap-3 text-lg font-semibold">
              <span className="flex size-8 items-center justify-center rounded-full bg-sea text-sm text-white">{e.dia}</span>
              Dia {e.dia}
            </h2>
            <ul className="list-disc space-y-1 pl-5 text-sm">{e.atividades.map((a, i) => <li key={i}>{a}</li>)}</ul>
            {e.fotos && e.fotos.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {e.fotos.map((url) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={url} src={url} alt={`Foto do dia ${e.dia}`} className="h-32 rounded-lg object-cover" />
                ))}
              </div>
            )}
            {e.dicas && e.dicas.length > 0 && (
              <ul className="mt-3 space-y-1 border-t border-border pt-3 text-sm text-muted-foreground">
                {e.dicas.map((d, i) => <li key={i} className="flex gap-2"><Lightbulb size={14} className="mt-0.5 shrink-0 text-warning" />{d}</li>)}
              </ul>
            )}
          </Card>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-semibold">Avaliações</h2>
        <Card>
          <form className="flex flex-col gap-4"
            onSubmit={(e) => { e.preventDefault(); acao(() => api(`/roteiros/${id}/avaliacoes`, { method: 'POST', body: JSON.stringify({ nota: Number(nota), comentario: comentario || undefined }) }), 'Avaliação enviada!'); }}>
            <Field label="Nota" htmlFor="nota">
              <Select id="nota" className="sm:w-40" value={nota} onValueChange={setNota}
                opcoes={[5, 4, 3, 2, 1].map((n) => ({ valor: String(n), rotulo: `${n} ${n === 1 ? 'estrela' : 'estrelas'}` }))} />
            </Field>
            <Field label="Comentário (opcional)" htmlFor="comentario">
              <Textarea id="comentario" rows={3} value={comentario} onChange={(e) => setComentario(e.target.value)} />
            </Field>
            <Button className="self-start">Enviar avaliação</Button>
          </form>
        </Card>
        <div className="mt-4 flex flex-col gap-3">
          {avaliacoes.map((a) => (
            <Card key={a._id} className="p-4">
              <div className="flex items-center gap-2 text-sm">
                <Estrelas media={a.nota} />
                {a.usuarioNome && <span className="text-muted-foreground">{a.usuarioNome}</span>}
              </div>
              {a.comentario && <p className="mt-2 text-sm">{a.comentario}</p>}
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
