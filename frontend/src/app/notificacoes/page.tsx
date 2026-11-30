'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { api } from '../lib/api';
import type { Notificacao } from '../lib/tipos';
import { Button } from '../components/ui/Button';
import { Alert, Card } from '../components/ui/Card';
import { cn } from '../lib/cn';

export default function Notificacoes() {
  const [itens, setItens] = useState<Notificacao[] | null>(null);
  const [erro, setErro] = useState('');

  const carregar = useCallback(() => {
    api<Notificacao[]>('/notificacoes').then(setItens).catch((e) => setErro((e as Error).message));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    carregar();
  }, [carregar]);

  async function marcar(id: string) {
    try {
      await api(`/notificacoes/${id}/lida`, { method: 'PATCH' });
      carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Notificações</h1>
      {erro && <Alert>{erro} — faça login para continuar.</Alert>}
      <div className="flex flex-col gap-3">
        {itens?.map((n) => (
          <Card key={n._id} className={cn('flex items-start justify-between gap-3 p-4', !n.lida && 'border-primary')}>
            <div>
              <p className="font-medium">{n.titulo}</p>
              <p className="text-sm text-muted-foreground">{n.corpo}</p>
              <p className="mt-1 text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleString('pt-BR')}</p>
              {n.roteiroId && <Link href={`/roteiros/${n.roteiroId}`} className="text-sm font-medium text-primary">Ver roteiro</Link>}
            </div>
            {!n.lida && <Button variant="ghost" size="sm" onClick={() => marcar(n._id)}><Check size={16} /> Lida</Button>}
          </Card>
        ))}
      </div>
      {itens?.length === 0 && <p className="py-12 text-center text-muted-foreground">Nenhuma notificação.</p>}
    </main>
  );
}
