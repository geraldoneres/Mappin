'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../lib/api';
import type { Pagina, Roteiro } from '../lib/tipos';
import CartaoRoteiro from '../components/CartaoRoteiro';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/Card';

export default function Feed() {
  const [page, setPage] = useState(1);
  const [dados, setDados] = useState<Pagina<Roteiro> | null>(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api<Pagina<Roteiro>>(`/roteiros/feed?page=${page}&limit=9`)
      .then(setDados).catch((e) => setErro((e as Error).message));
  }, [page]);

  const totalPaginas = dados ? Math.max(1, Math.ceil(dados.total / dados.limit)) : 1;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Feed de quem você segue</h1>
        <Button asChild variant="outline" size="sm"><Link href="/seguindo">Gerenciar seguindo</Link></Button>
      </div>
      {erro && <Alert>{erro} — faça login para continuar.</Alert>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {dados?.resultados.map((r) => <CartaoRoteiro key={r._id} r={r} />)}
      </div>
      {dados?.resultados.length === 0 && (
        <p className="py-12 text-center text-muted-foreground">Nada por aqui. Siga criadores para ver os roteiros deles.</p>
      )}
      {dados && dados.total > dados.limit && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Anterior</Button>
          <span className="text-sm text-muted-foreground">{page} / {totalPaginas}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPaginas} onClick={() => setPage(page + 1)}>Próxima</Button>
        </div>
      )}
    </main>
  );
}
