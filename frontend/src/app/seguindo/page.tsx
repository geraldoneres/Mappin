'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { UserMinus } from 'lucide-react';
import { api } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Alert, Badge, Card } from '../components/ui/Card';

type Seguido = { id: string; nome: string; perfil: string; totalSeguidores: number };

export default function Seguindo() {
  const [itens, setItens] = useState<Seguido[] | null>(null);
  const [erro, setErro] = useState('');

  const carregar = useCallback(() => {
    api<Seguido[]>('/users/me/seguindo').then(setItens).catch((e) => setErro((e as Error).message));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    carregar();
  }, [carregar]);

  async function deixar(id: string) {
    try {
      await api(`/users/${id}/seguir`, { method: 'DELETE' });
      carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Seguindo</h1>
      {erro && <Alert>{erro}</Alert>}
      <div className="flex flex-col gap-3">
        {itens?.map((u) => (
          <Card key={u.id} className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium"><Link href={`/usuarios/${u.id}`} className="hover:text-primary hover:underline">{u.nome}</Link> <Badge className="ml-1 capitalize">{u.perfil}</Badge></p>
              <p className="text-sm text-muted-foreground">{u.totalSeguidores} seguidores</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => deixar(u.id)}><UserMinus size={16} /> Deixar de seguir</Button>
          </Card>
        ))}
      </div>
      {itens?.length === 0 && <p className="py-12 text-center text-muted-foreground">Você ainda não segue ninguém. Abra um roteiro e siga o autor.</p>}
    </main>
  );
}
