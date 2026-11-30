'use client';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import type { Roteiro } from '../../lib/tipos';
import FormRoteiro from '../../components/FormRoteiro';

export default function NovoRoteiro() {
  const router = useRouter();
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Novo roteiro</h1>
      <FormRoteiro enviar="Publicar roteiro" onSubmit={async (d) => {
        const r = await api<Roteiro>('/roteiros', { method: 'POST', body: JSON.stringify(d) });
        router.push(`/roteiros/${r._id}`);
      }} />
    </main>
  );
}
