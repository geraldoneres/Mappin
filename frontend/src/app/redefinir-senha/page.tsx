'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '../lib/api';
import PaginaAuth from '../components/PaginaAuth';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/Field';
import { Alert } from '../components/ui/Card';

export default function RedefinirSenha() {
  const router = useRouter();
  const params = useSearchParams();
  const [token, setToken] = useState(params.get('token') ?? '');
  const [novaSenha, setNovaSenha] = useState('');
  const [erro, setErro] = useState('');

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      await api('/auth/redefinir-senha', { method: 'POST', body: JSON.stringify({ token, novaSenha }) });
      router.push('/login');
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  return (
    <PaginaAuth titulo="Nova senha" subtitulo="Defina uma nova senha para sua conta">
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <Field label="Código do e-mail" htmlFor="token">
          <Input id="token" value={token} onChange={(e) => setToken(e.target.value)} required />
        </Field>
        <Field label="Nova senha (mínimo 8 caracteres)" htmlFor="senha">
          <Input id="senha" type="password" minLength={8} value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} required />
        </Field>
        {erro && <Alert>{erro}</Alert>}
        <Button>Redefinir senha</Button>
        <Link href="/login" className="text-center text-sm font-medium text-primary">Voltar ao login</Link>
      </form>
    </PaginaAuth>
  );
}
