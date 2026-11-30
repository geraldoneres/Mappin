'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import * as Dropdown from '@radix-ui/react-dropdown-menu';
import * as Avatar from '@radix-ui/react-avatar';
import { Bell, Compass, Heart, LogOut, Map, PlusCircle, Rss, ShieldAlert, User, Users } from 'lucide-react';
import { Button } from './ui/Button';
import ThemeToggle from './ThemeToggle';
import type { Usuario } from '../lib/tipos';

const item = 'flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-muted';

export default function Nav() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  useEffect(() => {
    const salvo = localStorage.getItem('usuario');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (salvo) setUsuario(JSON.parse(salvo));
  }, []);

  function sair() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
    router.push('/login');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="font-display flex items-center gap-2 text-xl font-semibold tracking-tight">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground"><Compass size={18} /></span> Mappin
        </Link>
        <ThemeToggle />
        {usuario ? (
          <>
            {usuario.perfil === 'criador' && (
              <Button asChild size="sm">
                <Link href="/roteiros/novo"><PlusCircle size={16} /> Novo roteiro</Link>
              </Button>
            )}
            <Button asChild variant="ghost" size="sm" aria-label="Notificações">
              <Link href="/notificacoes"><Bell size={18} /></Link>
            </Button>
            <Dropdown.Root>
              <Dropdown.Trigger asChild>
                <button aria-label="Menu do usuário"
                  className="cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-ring">
                  <Avatar.Root className="flex size-9 items-center justify-center rounded-full bg-accent font-semibold text-accent-foreground">
                    <Avatar.Fallback>{usuario.nome.charAt(0).toUpperCase()}</Avatar.Fallback>
                  </Avatar.Root>
                </button>
              </Dropdown.Trigger>
              <Dropdown.Portal>
                <Dropdown.Content align="end" sideOffset={8}
                  className="z-50 min-w-48 rounded-xl border border-border bg-card p-1.5 shadow-lg">
                  <div className="px-3 py-2 text-sm">
                    <p className="font-medium">{usuario.nome}</p>
                    <p className="text-xs capitalize text-muted-foreground">{usuario.perfil}</p>
                  </div>
                  <Dropdown.Separator className="my-1 h-px bg-border" />
                  <Dropdown.Item asChild><Link href="/perfil" className={item}><User size={16} /> Meu perfil</Link></Dropdown.Item>
                  {usuario.perfil === 'moderador' ? (
                    <Dropdown.Item asChild><Link href="/moderacao" className={item}><ShieldAlert size={16} /> Moderação</Link></Dropdown.Item>
                  ) : (
                    <>
                      <Dropdown.Item asChild><Link href="/feed" className={item}><Rss size={16} /> Feed</Link></Dropdown.Item>
                      <Dropdown.Item asChild><Link href="/seguindo" className={item}><Users size={16} /> Seguindo</Link></Dropdown.Item>
                      <Dropdown.Item asChild><Link href="/favoritos" className={item}><Heart size={16} /> Favoritos</Link></Dropdown.Item>
                    </>
                  )}
                  {usuario.perfil === 'criador' && (
                    <Dropdown.Item asChild><Link href="/meus" className={item}><Map size={16} /> Meus roteiros</Link></Dropdown.Item>
                  )}
                  <Dropdown.Separator className="my-1 h-px bg-border" />
                  <Dropdown.Item onSelect={sair} className={item}><LogOut size={16} /> Sair</Dropdown.Item>
                </Dropdown.Content>
              </Dropdown.Portal>
            </Dropdown.Root>
          </>
        ) : (
          <span className="flex gap-2">
            <Button asChild variant="ghost" size="sm"><Link href="/login">Entrar</Link></Button>
            <Button asChild size="sm"><Link href="/cadastro">Cadastrar</Link></Button>
          </span>
        )}
      </nav>
    </header>
  );
}
