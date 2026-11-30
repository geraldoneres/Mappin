'use client';
import { useState } from 'react';
import Link from 'next/link';
import { api } from '../lib/api';
import PaginaAuth from '../components/PaginaAuth';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/Field';
import { Alert } from '../components/ui/Card';

export default function EsqueciSenha() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<{ tipo: 'erro' | 'info'; texto: string } | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api('/auth/esqueci-senha', { method: 'POST', body: JSON.stringify({ email }) });
      setMsg({ tipo: 'info', texto: 'Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha.' });
    } catch (err) {
      setMsg({ tipo: 'erro', texto: (err as Error).message });
    }
  }

  return (
    <PaginaAuth titulo="Recuperar senha" subtitulo="Informe seu e-mail para receber o link">
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <Field label="E-mail" htmlFor="email">
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        {msg && <Alert tipo={msg.tipo}>{msg.texto}</Alert>}
        <Button>Enviar link</Button>
        <Link href="/login" className="text-center text-sm font-medium text-primary">Voltar ao login</Link>
      </form>
    </PaginaAuth>
  );
}
