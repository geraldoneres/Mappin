'use client';
import { useState } from 'react';
import Link from 'next/link';
import { api } from '../lib/api';
import PaginaAuth from '../components/PaginaAuth';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/Field';
import { Alert } from '../components/ui/Card';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      const res = await api<{ token: string; user: { nome: string; perfil: string } }>(
        '/auth/login',
        { method: 'POST', body: JSON.stringify({ email, senha }) },
      );
      localStorage.setItem('token', res.token);
      localStorage.setItem('usuario', JSON.stringify(res.user));
      window.location.href = '/';
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  return (
    <PaginaAuth titulo="Bem-vindo de volta" subtitulo="Entre para explorar e salvar roteiros">
      <form onSubmit={entrar} className="flex flex-col gap-4">
        <Field label="E-mail" htmlFor="email">
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="Senha" htmlFor="senha">
          <Input id="senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        </Field>
        <Link href="/esqueci-senha" className="-mt-2 self-end text-sm text-primary">Esqueci minha senha</Link>
        {erro && <Alert>{erro}</Alert>}
        <Button>Entrar</Button>
        <p className="text-center text-sm text-muted-foreground">
          Não tem conta? <Link href="/cadastro" className="font-medium text-primary">Cadastre-se</Link>
        </p>
      </form>
    </PaginaAuth>
  );
}
