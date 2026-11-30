import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { authApi, RespostaAuth, usersApi, Usuario } from '../api';
import { setAoExpirarSessao, setToken } from '../api/client';

const CHAVE = 'mappin.token';

interface AuthCtx {
  usuario: Usuario | null;
  carregando: boolean;
  login: (email: string, senha: string) => Promise<void>;
  registrar: (d: Parameters<typeof authApi.registrar>[0]) => Promise<void>;
  sair: () => Promise<void>;
  atualizarUsuario: (u: Usuario) => void;
}

const Ctx = createContext<AuthCtx>(null as unknown as AuthCtx);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  const sair = useCallback(async () => {
    setToken(null);
    setUsuario(null);
    await SecureStore.deleteItemAsync(CHAVE).catch(() => {});
  }, []);

  useEffect(() => {
    setAoExpirarSessao(() => {
      sair();
    });
    (async () => {
      try {
        const salvo = await SecureStore.getItemAsync(CHAVE);
        if (salvo) {
          setToken(salvo);
          setUsuario(await usersApi.me());
        }
      } catch {
        // token inválido/expirado ou API fora do ar: segue deslogado
        setToken(null);
      } finally {
        setCarregando(false);
      }
    })();
    return () => setAoExpirarSessao(null);
  }, [sair]);

  const aplicar = useCallback(async (r: RespostaAuth) => {
    setToken(r.token);
    await SecureStore.setItemAsync(CHAVE, r.token);
    setUsuario(await usersApi.me());
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({
      usuario,
      carregando,
      login: async (email, senha) => aplicar(await authApi.login(email, senha)),
      registrar: async (d) => aplicar(await authApi.registrar(d)),
      sair,
      atualizarUsuario: setUsuario,
    }),
    [usuario, carregando, aplicar, sair],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
