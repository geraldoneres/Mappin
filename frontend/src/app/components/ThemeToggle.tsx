'use client';
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from './ui/Button';

export default function ThemeToggle() {
  const [escuro, setEscuro] = useState(false);

  useEffect(() => {
    const forcado = document.documentElement.dataset.theme;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEscuro(forcado ? forcado === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  }, []);

  function alternar() {
    const proximo = escuro ? 'light' : 'dark';
    document.documentElement.dataset.theme = proximo;
    try { localStorage.setItem('tema', proximo); } catch {}
    setEscuro(!escuro);
  }

  return (
    <Button variant="ghost" size="sm" onClick={alternar} className="ml-auto"
      aria-label={escuro ? 'Mudar para tema claro' : 'Mudar para tema escuro'}>
      {escuro ? <Sun size={18} /> : <Moon size={18} />}
    </Button>
  );
}
