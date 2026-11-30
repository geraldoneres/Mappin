'use client';
import { useState } from 'react';
import { ImagePlus, Plus, X } from 'lucide-react';
import { api } from '../lib/api';
import type { Etapa } from '../lib/tipos';
import { Button } from './ui/Button';
import { Field, Input, Textarea } from './ui/Field';
import { Alert, Card } from './ui/Card';

export type DadosRoteiro = { titulo: string; destino: string; duracao: number; orcamento: number; estilo?: string; etapas: Etapa[] };

const linhas = (t: string) => t.split('\n').map((s) => s.trim()).filter(Boolean);

type Props = { inicial?: DadosRoteiro; enviar: string; onSubmit: (d: DadosRoteiro) => Promise<void> };

export default function FormRoteiro({ inicial, enviar, onSubmit }: Props) {
  const [f, setF] = useState({
    titulo: inicial?.titulo ?? '', destino: inicial?.destino ?? '',
    duracao: inicial?.duracao ?? 1, orcamento: inicial?.orcamento ?? 0, estilo: inicial?.estilo ?? '',
  });
  const [dias, setDias] = useState<Etapa[]>(inicial?.etapas.length ? inicial.etapas : [{ dia: 1, atividades: [] }]);
  const [erro, setErro] = useState('');

  const atualizarDia = (i: number, parte: Partial<Etapa>) =>
    setDias(dias.map((d, j) => (j === i ? { ...d, ...parte } : d)));

  async function enviarFoto(i: number, arquivo?: File) {
    if (!arquivo) return;
    const dados = new FormData();
    dados.append('file', arquivo);
    try {
      const { url } = await api<{ url: string }>('/media/upload', { method: 'POST', body: dados });
      atualizarDia(i, { fotos: [...(dias[i].fotos ?? []), url] });
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      await onSubmit({
        ...f,
        estilo: f.estilo || undefined,
        etapas: dias.map((d, i) => ({ ...d, dia: i + 1 })),
      });
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  return (
    <form onSubmit={salvar} className="flex flex-col gap-6">
      <Card className="flex flex-col gap-4">
        <Field label="Título" htmlFor="titulo">
          <Input id="titulo" value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} required minLength={3} />
        </Field>
        <Field label="Destino" htmlFor="destino">
          <Input id="destino" value={f.destino} onChange={(e) => setF({ ...f, destino: e.target.value })} required minLength={2} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Duração (dias)" htmlFor="duracao">
            <Input id="duracao" type="number" min={1} value={f.duracao} onChange={(e) => setF({ ...f, duracao: Number(e.target.value) })} required />
          </Field>
          <Field label="Orçamento (R$)" htmlFor="orcamento">
            <Input id="orcamento" type="number" min={0} value={f.orcamento} onChange={(e) => setF({ ...f, orcamento: Number(e.target.value) })} required />
          </Field>
          <Field label="Estilo" htmlFor="estilo">
            <Input id="estilo" placeholder="cultural" value={f.estilo} onChange={(e) => setF({ ...f, estilo: e.target.value })} />
          </Field>
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        <h2 className="font-semibold">Dia a dia</h2>
        {dias.map((d, i) => (
          <Card key={i} className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Dia {i + 1}</h3>
              {dias.length > 1 && (
                <Button type="button" variant="ghost" size="sm" aria-label={`Remover dia ${i + 1}`}
                  onClick={() => setDias(dias.filter((_, j) => j !== i))}><X size={16} /></Button>
              )}
            </div>
            <Field label="Atividades — uma por linha" htmlFor={`atv-${i}`}>
              <Textarea id={`atv-${i}`} rows={3} defaultValue={d.atividades.join('\n')}
                onChange={(e) => atualizarDia(i, { atividades: linhas(e.target.value) })} />
            </Field>
            <Field label="Dicas — uma por linha" htmlFor={`dicas-${i}`}>
              <Textarea id={`dicas-${i}`} rows={2} defaultValue={(d.dicas ?? []).join('\n')}
                onChange={(e) => atualizarDia(i, { dicas: linhas(e.target.value) })} />
            </Field>
            <div className="flex flex-wrap items-center gap-2">
              {d.fotos?.map((url) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={url} src={url} alt="" className="size-16 rounded-lg object-cover" />
              ))}
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium hover:bg-muted">
                <ImagePlus size={16} /> Adicionar foto
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
                  onChange={(e) => { enviarFoto(i, e.target.files?.[0]); e.target.value = ''; }} />
              </label>
            </div>
          </Card>
        ))}
        <Button type="button" variant="outline" className="self-start"
          onClick={() => setDias([...dias, { dia: dias.length + 1, atividades: [] }])}>
          <Plus size={16} /> Adicionar dia
        </Button>
      </div>

      {erro && <Alert>{erro}</Alert>}
      <Button size="lg">{enviar}</Button>
    </form>
  );
}
