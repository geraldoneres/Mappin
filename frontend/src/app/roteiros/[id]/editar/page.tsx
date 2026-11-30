'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '../../../lib/api';
import type { Roteiro } from '../../../lib/tipos';
import FormRoteiro from '../../../components/FormRoteiro';
import { Alert } from '../../../components/ui/Card';

export default function EditarRoteiro() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [r, setR] = useState<Roteiro | null>(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api<Roteiro>(`/roteiros/${id}`).then(setR).catch((e) => setErro((e as Error).message));
  }, [id]);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Editar roteiro</h1>
      {erro && <Alert>{erro}</Alert>}
      {r && (
        <FormRoteiro inicial={r} enviar="Salvar alterações" onSubmit={async (d) => {
          await api(`/roteiros/${id}`, { method: 'PATCH', body: JSON.stringify(d) });
          router.push(`/roteiros/${id}`);
        }} />
      )}
    </main>
  );
}
