import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Roteiro } from '../api';
import { cores, corCapa, raio, sombra } from '../theme';

export function Botao({
  titulo,
  onPress,
  carregando,
  desabilitado,
  variante = 'primario',
  style,
}: {
  titulo: string;
  onPress: () => void;
  carregando?: boolean;
  desabilitado?: boolean;
  variante?: 'primario' | 'secundario' | 'perigo';
  style?: StyleProp<ViewStyle>;
}) {
  const bloqueado = carregando || desabilitado;
  const bg = variante === 'primario' ? cores.primaria : variante === 'perigo' ? cores.erro : 'transparent';
  const cor = variante === 'secundario' ? cores.primaria : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={bloqueado}
      style={[
        s.botao,
        { backgroundColor: bg, opacity: bloqueado ? 0.6 : 1 },
        variante === 'secundario' && { borderWidth: 1, borderColor: cores.primaria },
        variante === 'primario' && sombra,
        style,
      ]}
    >
      {carregando ? <ActivityIndicator color={cor} /> : <Text style={[s.botaoTxt, { color: cor }]}>{titulo}</Text>}
    </Pressable>
  );
}

export function Campo({ rotulo, ...props }: { rotulo: string } & TextInputProps) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={s.rotulo}>{rotulo}</Text>
      <TextInput accessibilityLabel={rotulo} style={s.input} placeholderTextColor={cores.suave} autoCapitalize="none" {...props} />    
    </View>
  );
}

export function Erro({ mensagem }: { mensagem?: string | null }) {
  if (!mensagem) return null;
  return <Text style={s.erro}>{mensagem}</Text>;
}

export function Carregando() {
  return (
    <View style={s.centro}>
      <ActivityIndicator size="large" color={cores.primaria} />
    </View>
  );
}

export function Vazio({ texto }: { texto: string }) {
  return (
    <View style={s.centro}>
      <Text style={{ fontSize: 40, marginBottom: 8 }}>🧭</Text>
      <Text style={{ color: cores.suave, textAlign: 'center', fontSize: 15, lineHeight: 22 }}>{texto}</Text>
    </View>
  );
}

export function Estrelas({ nota, total }: { nota: number; total?: number }) {
  const cheias = Math.round(nota);
  return (
    <Text style={{ color: cores.estrela }}>
      {'★'.repeat(cheias)}
      <Text style={{ color: cores.borda }}>{'★'.repeat(5 - cheias)}</Text>
      {total !== undefined && <Text style={{ color: cores.suave }}>{`  ${nota.toFixed(1)} (${total})`}</Text>}
    </Text>
  );
}

export const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function RoteiroCard({ roteiro, onPress }: { roteiro: Roteiro; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.card, { padding: 0, overflow: 'hidden' }, sombra, pressed && { opacity: 0.85 }]}>
      <View style={{ backgroundColor: corCapa(roteiro.destino), padding: 14, paddingTop: 28 }}>
        <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>📍 {roteiro.destino}</Text>
        {!!roteiro.estilo && <Text style={s.selo}>{roteiro.estilo}</Text>}
      </View>
      <View style={{ padding: 14 }}>
        <Text style={s.cardTitulo}>{roteiro.titulo}</Text>
        <Text style={{ color: cores.suave, marginTop: 4 }}>
          {roteiro.duracao} {roteiro.duracao === 1 ? 'dia' : 'dias'} · {moeda(roteiro.orcamento)}
        </Text>
        <View style={s.linha}>
          <Estrelas nota={roteiro.avaliacaoMedia} total={roteiro.totalAvaliacoes} />
          <Text style={{ color: cores.suave }}>por {roteiro.autorNome}</Text>
        </View>
      </View>
    </Pressable>
  );
}

/** Carrega dados de uma função async, expondo estado de loading/erro e recarga. */
export function useCarregar<T>(fn: () => Promise<T>, deps: React.DependencyList) {
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recarregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      setDados(await fn());
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado.');
    } finally {
      setCarregando(false);
    }
  }, deps);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  return { dados, erro, carregando, recarregar, setDados };
}

export const s = StyleSheet.create({
  botao: { paddingVertical: 15, borderRadius: raio.pilula, alignItems: 'center', justifyContent: 'center' },
  botaoTxt: { fontWeight: '700', fontSize: 16 },
  rotulo: { color: cores.texto, fontWeight: '600', marginBottom: 6, fontSize: 14 },
  input: {
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raio.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: cores.texto,
  },
  erro: { color: cores.erro, marginBottom: 12 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: {
    backgroundColor: cores.cartao,
    borderRadius: raio.lg,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  cardTitulo: { fontSize: 18, fontWeight: '800', color: cores.texto, letterSpacing: -0.2 },
  selo: { alignSelf: 'flex-start', marginTop: 8, color: '#fff', fontSize: 12, fontWeight: '600', backgroundColor: 'rgba(0,0,0,0.25)', paddingHorizontal: 10, paddingVertical: 3, borderRadius: raio.pilula, overflow: 'hidden', textTransform: 'capitalize' },
  linha: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 16 },
  titulo: { fontSize: 30, fontWeight: '800', color: cores.texto, marginBottom: 8, letterSpacing: -0.6, fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }) },
  secao: { fontSize: 20, fontWeight: '800', color: cores.texto, marginTop: 28, marginBottom: 10, fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }) },
});
