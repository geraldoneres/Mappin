import Link from 'next/link';
import { Calendar, Heart, MapPin, Wallet } from 'lucide-react';
import type { Roteiro } from '../lib/tipos';
import { capa } from '../lib/capa';
import { Estrelas } from './ui/Estrelas';

export default function CartaoRoteiro({ r }: { r: Roteiro }) {
  return (
    <Link href={`/roteiros/${r._id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-ring">
      <div className="relative flex h-32 items-end p-4 text-white" style={{ background: capa(r.destino) }}>
        <MapPin size={96} strokeWidth={1} className="absolute -right-3 -top-3 opacity-15" aria-hidden />
        <p className="relative flex items-center gap-1.5 text-sm font-semibold"><MapPin size={14} /> {r.destino}</p>
        {r.estilo && <span className="absolute right-3 top-3 rounded-full bg-black/25 px-2.5 py-0.5 text-xs font-medium capitalize backdrop-blur">{r.estilo}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-lg font-semibold leading-snug group-hover:text-primary">{r.titulo}</h2>
        <div className="mt-3 flex gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5"><Calendar size={14} /> {r.duracao} {r.duracao === 1 ? 'dia' : 'dias'}</span>
          <span className="flex items-center gap-1.5"><Wallet size={14} /> R$ {r.orcamento}</span>
        </div>
        <div className="mt-auto flex items-center justify-between pt-5 text-sm text-muted-foreground">
          <span className="truncate">por <span className="font-medium text-foreground">{r.autorNome}</span></span>
          <span className="flex shrink-0 items-center gap-3">
            <Estrelas media={r.avaliacaoMedia} total={r.totalAvaliacoes} />
            <span className="flex items-center gap-1"><Heart size={14} /> {r.totalFavoritos}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
