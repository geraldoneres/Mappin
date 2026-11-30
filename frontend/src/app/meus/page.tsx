'use client';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { Roteiro } from '../lib/tipos';
import CartaoRoteiro from '../components/CartaoRoteiro';
import { Alert } from '../components/ui/Card';

export default function Pagina() {
  const [itens, setItens] = useState<Roteiro[] | null>(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api<Roteiro[]>('/roteiros/me').then(setItens).catch((e) => setErro((e as Error).message));
  }, []);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Meus roteiros</h1>
      {erro && <Alert>{erro} — faça login para continuar.</Alert>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {itens?.map((r) => <CartaoRoteiro key={r._id} r={r} />)}
      </div>
      {itens?.length === 0 && <p className="py-12 text-center text-muted-foreground">Você ainda não criou nenhum roteiro.</p>}
    </main>
  );
}
