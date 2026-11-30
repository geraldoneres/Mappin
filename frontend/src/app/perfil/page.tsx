'use client';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { Perfil } from '../lib/tipos';
import { Button } from '../components/ui/Button';
import { Field, Input, Textarea } from '../components/ui/Field';
import { Alert, Card } from '../components/ui/Card';

const lista = (t: string) => t.split(',').map((s) => s.trim()).filter(Boolean);

export default function PerfilPage() {
  const [p, setP] = useState<Perfil | null>(null);
  const [f, setF] = useState({ nome: '', bio: '', fotoPerfilUrl: '', estilos: '', destinos: '', orcamentoMedio: '' });
  const [msg, setMsg] = useState<{ tipo: 'erro' | 'info'; texto: string } | null>(null);

  useEffect(() => {
    api<Perfil>('/users/me').then((u) => {
      setP(u);
      setF({
        nome: u.nome, bio: u.bio, fotoPerfilUrl: u.fotoPerfilUrl,
        estilos: u.preferencias.estilos.join(', '), destinos: u.preferencias.destinosInteresse.join(', '),
        orcamentoMedio: u.preferencias.orcamentoMedio?.toString() ?? '',
      });
    }).catch((e) => setMsg({ tipo: 'erro', texto: `${(e as Error).message} — faça login para continuar.` }));
  }, []);

  async function enviarFoto(arquivo?: File) {
    if (!arquivo) return;
    const dados = new FormData();
    dados.append('file', arquivo);
    try {
      const { url } = await api<{ url: string }>('/media/upload', { method: 'POST', body: dados });
      setF((x) => ({ ...x, fotoPerfilUrl: url }));
    } catch (e) {
      setMsg({ tipo: 'erro', texto: (e as Error).message });
    }
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    try {
      const u = await api<Perfil>('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({
          nome: f.nome, bio: f.bio,
          ...(f.fotoPerfilUrl ? { fotoPerfilUrl: f.fotoPerfilUrl } : {}),
          preferencias: {
            estilos: lista(f.estilos), destinosInteresse: lista(f.destinos),
            ...(f.orcamentoMedio ? { orcamentoMedio: Number(f.orcamentoMedio) } : {}),
          },
        }),
      });
      setP(u);
      localStorage.setItem('usuario', JSON.stringify({ id: u.id, nome: u.nome, email: u.email, perfil: u.perfil }));
      setMsg({ tipo: 'info', texto: 'Perfil atualizado.' });
    } catch (err) {
      setMsg({ tipo: 'erro', texto: (err as Error).message });
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Meu perfil</h1>
      {p && <p className="mb-4 text-sm text-muted-foreground">{p.email} · {p.totalSeguidores} seguidores · {p.totalSeguindo} seguindo</p>}
      {p && (
        <Card>
          <form onSubmit={salvar} className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              {f.fotoPerfilUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.fotoPerfilUrl} alt="Foto de perfil" className="size-16 rounded-full object-cover" />
              )}
              <label className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted">
                Trocar foto
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => enviarFoto(e.target.files?.[0])} />
              </label>
            </div>
            <Field label="Nome" htmlFor="nome"><Input id="nome" value={f.nome} minLength={2} onChange={(e) => setF({ ...f, nome: e.target.value })} required /></Field>
            <Field label={`Bio (${f.bio.length}/300)`} htmlFor="bio"><Textarea id="bio" rows={3} maxLength={300} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></Field>
            <Field label="Estilos preferidos (separados por vírgula)" htmlFor="estilos"><Input id="estilos" value={f.estilos} onChange={(e) => setF({ ...f, estilos: e.target.value })} /></Field>
            <Field label="Destinos de interesse (separados por vírgula)" htmlFor="destinos"><Input id="destinos" value={f.destinos} onChange={(e) => setF({ ...f, destinos: e.target.value })} /></Field>
            <Field label="Orçamento médio (R$)" htmlFor="orc"><Input id="orc" type="number" min={0} value={f.orcamentoMedio} onChange={(e) => setF({ ...f, orcamentoMedio: e.target.value })} /></Field>
            {msg && <Alert tipo={msg.tipo}>{msg.texto}</Alert>}
            <Button className="self-start">Salvar</Button>
          </form>
        </Card>
      )}
      {!p && msg && <Alert tipo={msg.tipo}>{msg.texto}</Alert>}
    </main>
  );
}
