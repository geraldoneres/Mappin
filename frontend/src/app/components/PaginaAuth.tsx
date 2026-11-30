import { Compass } from 'lucide-react';
import { Card } from './ui/Card';

export default function PaginaAuth({ titulo, subtitulo, children }: { titulo: string; subtitulo: string; children: React.ReactNode }) {
  return (
    <main className="grid flex-1 lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden p-12 text-white lg:flex" style={{ backgroundColor: '#0f4c5c' }}>
        <Compass size={420} strokeWidth={0.6} className="absolute -bottom-24 -right-24 opacity-10" aria-hidden />
        <p className="font-display flex items-center gap-2 text-2xl font-semibold"><Compass size={26} /> Mappin</p>
        <div className="relative">
          <p className="font-display text-4xl font-semibold leading-tight">Cada viagem boa começa com um bom roteiro.</p>
          <p className="mt-4 max-w-sm text-white/75">Descubra, salve e compartilhe roteiros feitos por quem já esteve lá.</p>
        </div>
      </aside>
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-semibold tracking-tight">{titulo}</h1>
          <p className="mb-6 mt-1.5 text-muted-foreground">{subtitulo}</p>
          <Card>{children}</Card>
        </div>
      </div>
    </main>
  );
}
