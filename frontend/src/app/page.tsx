'use client';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, Search } from 'lucide-react';
import { api } from './lib/api';
import type { Pagina, Roteiro } from './lib/tipos';
import CartaoRoteiro from './components/CartaoRoteiro';
import { Button } from './components/ui/Button';
import { Input } from './components/ui/Field';
import { Select } from './components/ui/Select';
import { Alert } from './components/ui/Card';

export default function Home() {
  const [q, setQ] = useState('');
  const [ordenar, setOrdenar] = useState('recentes');
  const [page, setPage] = useState(1);
  const [dados, setDados] = useState<Pagina<Roteiro> | null>(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const params = new URLSearchParams({ ordenar, page: String(page), limit: '9' });
    if (q) params.set('q', q);
    api<Pagina<Roteiro>>(`/roteiros?${params}`)
      .then((d) => { setDados(d); setErro(''); })
      .catch((e) => setErro((e as Error).message));
  }, [q, ordenar, page]);

  const totalPaginas = dados ? Math.max(1, Math.ceil(dados.total / dados.limit)) : 1;

  return (
    <>
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">Roteiros da comunidade</p>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">Descubra o próximo destino, do jeito de quem já foi.</h1>
            <p className="mt-4 max-w-lg text-lg text-muted-foreground">Dia a dia, dicas e custos reais. Salve, adapte e compartilhe os seus.</p>
            <div className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-4 top-4 text-muted-foreground" />
                <Input className="h-12 rounded-full pl-10" placeholder="Para onde você quer ir?" aria-label="Buscar roteiros"
                  value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
              </div>
              <Select className="h-12 rounded-full sm:w-48" value={ordenar} onValueChange={(v) => { setOrdenar(v); setPage(1); }}
                opcoes={[{ valor: 'recentes', rotulo: 'Mais recentes' }, { valor: 'avaliacao', rotulo: 'Melhor avaliados' }]} />
            </div>
          </div>
          <div className="relative hidden h-64 overflow-hidden rounded-3xl lg:block" style={{ background: 'linear-gradient(135deg,#0f4c5c,#b8461f)' }} aria-hidden>
            <Compass size={300} strokeWidth={0.6} className="absolute -bottom-16 -right-12 text-white/20" />
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        {erro && <Alert>{erro}</Alert>}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {dados?.resultados.map((r) => <CartaoRoteiro key={r._id} r={r} />)}
        </div>
        {dados?.resultados.length === 0 && <p className="py-12 text-center text-muted-foreground">Nenhum roteiro encontrado.</p>}
        <div className="mt-8 flex items-center justify-center gap-4">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /> Anterior</Button>
          <span className="text-sm text-muted-foreground">{page} / {totalPaginas}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPaginas} onClick={() => setPage(page + 1)}>Próxima <ChevronRight size={16} /></Button>
        </div>
      </main>
    </>
  );
}
