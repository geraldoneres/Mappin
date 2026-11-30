'use client';
import { useState } from 'react';
import * as D from '@radix-ui/react-dialog';
import { Flag } from 'lucide-react';
import { api } from '../lib/api';
import { Button } from './ui/Button';
import { Field, Textarea } from './ui/Field';
import { Select } from './ui/Select';
import { Alert } from './ui/Card';

export default function Denunciar({ roteiroId, aoEnviar }: { roteiroId: string; aoEnviar: (msg: string) => void }) {
  const [aberto, setAberto] = useState(false);
  const [motivo, setMotivo] = useState('spam');
  const [descricao, setDescricao] = useState('');
  const [erro, setErro] = useState('');

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      await api(`/roteiros/${roteiroId}/denuncias`, {
        method: 'POST', body: JSON.stringify({ motivo, descricao: descricao || undefined }),
      });
      setAberto(false);
      setDescricao('');
      aoEnviar('Denúncia enviada. Obrigado por ajudar a manter a comunidade segura.');
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  return (
    <D.Root open={aberto} onOpenChange={setAberto}>
      <D.Trigger asChild><Button variant="ghost"><Flag size={16} /> Denunciar</Button></D.Trigger>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-40 bg-black/50 [animation:fade-in_.15s]" />
        <D.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-6 shadow-xl [animation:pop-in_.15s]">
          <D.Title className="text-lg font-semibold">Denunciar roteiro</D.Title>
          <D.Description className="mt-1 text-sm text-muted-foreground">Nossa equipe de moderação analisará o conteúdo.</D.Description>
          <form onSubmit={enviar} className="mt-4 flex flex-col gap-4">
            <Field label="Motivo" htmlFor="motivo">
              <Select id="motivo" value={motivo} onValueChange={setMotivo} opcoes={[
                { valor: 'conteudo_falso', rotulo: 'Conteúdo falso' }, { valor: 'spam', rotulo: 'Spam' },
                { valor: 'inadequado', rotulo: 'Conteúdo inadequado' }, { valor: 'outro', rotulo: 'Outro' }]} />
            </Field>
            <Field label="Detalhes (opcional)" htmlFor="desc">
              <Textarea id="desc" rows={3} maxLength={500} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
            </Field>
            {erro && <Alert>{erro}</Alert>}
            <div className="flex justify-end gap-2">
              <D.Close asChild><Button type="button" variant="outline">Cancelar</Button></D.Close>
              <Button>Enviar denúncia</Button>
            </div>
          </form>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
