'use client';
import * as S from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../lib/cn';

type Props = {
  value: string;
  onValueChange: (v: string) => void;
  opcoes: { valor: string; rotulo: string }[];
  className?: string;
  id?: string;
};

export function Select({ value, onValueChange, opcoes, className, id }: Props) {
  return (
    <S.Root value={value} onValueChange={onValueChange}>
      <S.Trigger id={id}
        className={cn('flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 text-sm',
          'focus-visible:outline-2 focus-visible:outline-ring', className)}>
        <S.Value />
        <S.Icon><ChevronDown size={16} /></S.Icon>
      </S.Trigger>
      <S.Portal>
        <S.Content position="popper" sideOffset={4}
          className="z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-border bg-card p-1 shadow-lg">
          <S.Viewport>
            {opcoes.map((o) => (
              <S.Item key={o.valor} value={o.valor}
                className="relative flex cursor-pointer items-center rounded-md py-2 pl-8 pr-3 text-sm outline-none data-[highlighted]:bg-muted">
                <S.ItemIndicator className="absolute left-2"><Check size={14} /></S.ItemIndicator>
                <S.ItemText>{o.rotulo}</S.ItemText>
              </S.Item>
            ))}
          </S.Viewport>
        </S.Content>
      </S.Portal>
    </S.Root>
  );
}
