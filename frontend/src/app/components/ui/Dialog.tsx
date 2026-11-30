'use client';
import * as D from '@radix-ui/react-dialog';
import { Button } from './Button';

type Props = {
  gatilho: React.ReactNode;
  titulo: string;
  descricao: string;
  confirmar: string;
  onConfirmar: () => void;
};

export function Confirmacao({ gatilho, titulo, descricao, confirmar, onConfirmar }: Props) {
  return (
    <D.Root>
      <D.Trigger asChild>{gatilho}</D.Trigger>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-40 bg-black/50 [animation:fade-in_.15s]" />
        <D.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-6 shadow-xl [animation:pop-in_.15s]">
          <D.Title className="text-lg font-semibold">{titulo}</D.Title>
          <D.Description className="mt-2 text-sm text-muted-foreground">{descricao}</D.Description>
          <div className="mt-6 flex justify-end gap-2">
            <D.Close asChild><Button variant="outline">Cancelar</Button></D.Close>
            <D.Close asChild><Button onClick={onConfirmar}>{confirmar}</Button></D.Close>
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
