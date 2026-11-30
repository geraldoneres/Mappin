import { Star } from 'lucide-react';

export function Estrelas({ media, total }: { media: number; total?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star size={14} className="fill-warning text-warning" aria-hidden />
      <strong>{media.toFixed(1)}</strong>
      {total !== undefined && <span className="text-muted-foreground">({total})</span>}
    </span>
  );
}
