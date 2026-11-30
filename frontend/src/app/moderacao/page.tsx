'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../lib/api';
import type { Denuncia } from '../lib/tipos';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Alert, Badge, Card } from '../components/ui/Card';
import { Confirmacao } from '../components/ui/Dialog';

const motivos: Record<string, string> = {
  conteudo_falso: 'Conteúdo falso', spam: 'Spam', inadequado: 'Inadequado', outro: 'Outro',
};

export default function Moderacao() {
  const [status, setStatus] = useState('pendente');
  const [itens, setItens] = useState<Denuncia[] | null>(null);
  const [erro, setErro] = useState('');

  const carregar = useCallback(() => {
    api<Denuncia[]>(`/moderacao/denuncias?status=${status}`)
      .then((d) => { setItens(d); setErro(''); })
      .catch((e) => setErro((e as Error).message));
  }, [status]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    carregar();
  }, [carregar]);

  async function decidir(id: string, decisao: 'remover' | 'manter') {
    try {
      await api(`/moderacao/denuncias/${id}`, { method: 'PATCH', body: JSON.stringify({ decisao }) });
      carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Moderação</h1>
        <Select className="w-44" value={status} onValueChange={setStatus}
          opcoes={[{ valor: 'pendente', rotulo: 'Pendentes' }, { valor: 'procedente', rotulo: 'Procedentes' }, { valor: 'improcedente', rotulo: 'Improcedentes' }]} />
      </div>
      {erro && <Alert>{erro}</Alert>}
      <div className="flex flex-col gap-3">
        {itens?.map((d) => (
          <Card key={d._id} className="flex flex-col gap-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{motivos[d.motivo] ?? d.motivo}</Badge>
              <span className="text-xs text-muted-foreground">{new Date(d.createdAt).toLocaleString('pt-BR')}</span>
              <Link href={`/roteiros/${d.roteiroId}`} className="ml-auto text-sm font-medium text-primary">Ver roteiro</Link>
            </div>
            {d.descricao && <p className="text-sm">{d.descricao}</p>}
            {d.status === 'pendente' && (
              <div className="flex gap-2">
                <Confirmacao
                  gatilho={<Button variant="destructive" size="sm">Remover roteiro</Button>}
                  titulo="Remover roteiro?" descricao="A denúncia será marcada como procedente e o roteiro deixará de ser exibido."
                  confirmar="Remover" onConfirmar={() => decidir(d._id, 'remover')} />
                <Button variant="outline" size="sm" onClick={() => decidir(d._id, 'manter')}>Manter roteiro</Button>
              </div>
            )}
          </Card>
        ))}
      </div>
      {itens?.length === 0 && <p className="py-12 text-center text-muted-foreground">Nenhuma denúncia nesta categoria.</p>}
    </main>
  );
}
