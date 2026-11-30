'use client';
import { useState } from 'react';
import Link from 'next/link';
import { api } from '../lib/api';
import PaginaAuth from '../components/PaginaAuth';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/Field';
import { Select } from '../components/ui/Select';
import { Alert } from '../components/ui/Card';

export default function CadastroPage() {
  const [form, setForm] = useState({ nome: '', email: '', senha: '', perfil: 'planejador' });
  const [erro, setErro] = useState('');

  async function cadastrar(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      const res = await api<{ token: string; user: { nome: string; perfil: string } }>(
        '/users/register', { method: 'POST', body: JSON.stringify(form) });
      localStorage.setItem('token', res.token);
      localStorage.setItem('usuario', JSON.stringify(res.user));
      window.location.href = '/';
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  return (
    <PaginaAuth titulo="Crie sua conta" subtitulo="Compartilhe ou planeje sua próxima viagem">
      <form onSubmit={cadastrar} className="flex flex-col gap-4">
        <Field label="Nome" htmlFor="nome">
          <Input id="nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
        </Field>
        <Field label="E-mail" htmlFor="email">
          <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </Field>
        <Field label="Senha (mínimo 8 caracteres)" htmlFor="senha">
          <Input id="senha" type="password" minLength={8} value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} required />
        </Field>
        <Field label="Perfil" htmlFor="perfil">
          <Select id="perfil" value={form.perfil} onValueChange={(perfil) => setForm({ ...form, perfil })}
            opcoes={[{ valor: 'planejador', rotulo: 'Planejador (viajante)' }, { valor: 'criador', rotulo: 'Criador de roteiros' }]} />
        </Field>
        {erro && <Alert>{erro}</Alert>}
        <Button>Cadastrar</Button>
        <p className="text-center text-sm text-muted-foreground">
          Já tem conta? <Link href="/login" className="font-medium text-primary">Entrar</Link>
        </p>
      </form>
    </PaginaAuth>
  );
}
