import { cn } from '../../lib/cn';

export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-2xl border border-border bg-card p-6', className)} {...p} />;
}

export function Badge({ className, ...p }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground', className)} {...p} />
  );
}

export function Alert({ tipo = 'erro', children }: { tipo?: 'erro' | 'info'; children: React.ReactNode }) {
  return (
    <p role={tipo === 'erro' ? 'alert' : 'status'}
      className={cn('rounded-xl border-l-4 px-4 py-3 text-sm',
        tipo === 'erro' ? 'border-destructive bg-destructive/10 text-destructive' : 'border-sea bg-muted')}>
      {children}
    </p>
  );
}
