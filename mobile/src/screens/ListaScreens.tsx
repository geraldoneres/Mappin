import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { favoritosApi, Notificacao, notificacoesApi, Roteiro, roteirosApi } from '../api';
import { Carregando, Erro, RoteiroCard, s, useCarregar, Vazio } from '../components/ui';
import { cores } from '../theme';

type Nav = { navigate: (rota: string, params?: object) => void };

function ListaRoteiros({
  dados,
  erro,
  carregando,
  recarregar,
  vazio,
  topo,
}: {
  dados: Roteiro[] | null;
  erro: string | null;
  carregando: boolean;
  recarregar: () => void;
  vazio: string;
  topo?: React.ReactElement;
}) {
  const nav = useNavigation<Nav>();
  return (
    <FlatList
      data={dados ?? []}
      keyExtractor={(r) => r._id}
      ListHeaderComponent={
        <>
          {topo}
          <View style={{ paddingHorizontal: 16 }}>
            <Erro mensagem={erro} />
          </View>
        </>
      }
      ListEmptyComponent={carregando ? <Carregando /> : erro ? undefined : <Vazio texto={vazio} />}
      renderItem={({ item }) => <RoteiroCard roteiro={item} onPress={() => nav.navigate('RoteiroDetalhe', { id: item._id })} />}
      refreshControl={<RefreshControl refreshing={carregando && !!dados} onRefresh={recarregar} />}
      contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
      style={s.tela}
    />
  );
}

export function ExplorarScreen() {
  const nav = useNavigation<Nav>();
  const [q, setQ] = useState('');
  const [ordenar, setOrdenar] = useState<'recentes' | 'avaliacao'>('recentes');
  const [busca, setBusca] = useState('');
  const { dados, erro, carregando, recarregar } = useCarregar(
    () => roteirosApi.buscar({ q: busca || undefined, ordenar, limit: 30 }),
    [busca, ordenar],
  );

  return (
    <ListaRoteiros
      dados={dados?.resultados ?? null}
      erro={erro}
      carregando={carregando}
      recarregar={recarregar}
      vazio="Nenhum roteiro encontrado."
      topo={
        <View style={{ padding: 16, paddingBottom: 0 }}>
          <Text style={[s.titulo, { fontSize: 28, lineHeight: 34 }]}>Para onde vamos?</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              style={[s.input, { flex: 1, borderRadius: 999, paddingHorizontal: 18 }]}
              placeholder="Buscar destino ou título"
              placeholderTextColor={cores.suave}
              value={q}
              onChangeText={setQ}
              onSubmitEditing={() => setBusca(q.trim())}
              returnKeyType="search"
            />
            <Pressable onPress={() => nav.navigate('Notificacoes')} style={[s.input, { justifyContent: 'center', borderRadius: 999 }]}>
              <Text style={{ fontSize: 18 }}>🔔</Text>
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            {(['recentes', 'avaliacao'] as const).map((o) => (
              <Pressable
                key={o}
                onPress={() => setOrdenar(o)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 999,
                  backgroundColor: ordenar === o ? cores.petroleo : cores.cartao,
                  borderWidth: 1,
                  borderColor: ordenar === o ? cores.petroleo : cores.borda,
                }}
              >
                <Text style={{ color: ordenar === o ? '#fff' : cores.texto }}>{o === 'recentes' ? 'Recentes' : 'Mais bem avaliados'}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      }
    />
  );
}

export function FeedScreen() {
  const { dados, erro, carregando, recarregar } = useCarregar(() => roteirosApi.feed(1, 30), []);
  useFocusEffect(useCallback(() => void recarregar(), [recarregar]));
  return (
    <ListaRoteiros
      dados={dados?.resultados ?? null}
      erro={erro}
      carregando={carregando}
      recarregar={recarregar}
      vazio="Siga criadores para ver os roteiros deles aqui."
    />
  );
}

export function FavoritosScreen() {
  const { dados, erro, carregando, recarregar } = useCarregar(() => favoritosApi.listar(), []);
  useFocusEffect(useCallback(() => void recarregar(), [recarregar]));
  return <ListaRoteiros dados={dados} erro={erro} carregando={carregando} recarregar={recarregar} vazio="Você ainda não favoritou nenhum roteiro." />;
}

export function MeusRoteirosScreen() {
  const { dados, erro, carregando, recarregar } = useCarregar(() => roteirosApi.meus(), []);
  useFocusEffect(useCallback(() => void recarregar(), [recarregar]));
  return <ListaRoteiros dados={dados} erro={erro} carregando={carregando} recarregar={recarregar} vazio="Você ainda não criou roteiros." />;
}

export function NotificacoesScreen() {
  const { dados, erro, carregando, recarregar, setDados } = useCarregar(() => notificacoesApi.listar(), []);
  const nav = useNavigation<Nav>();

  const abrir = async (n: Notificacao) => {
    if (!n.lida) {
      setDados((atual) => atual?.map((x) => (x._id === n._id ? { ...x, lida: true } : x)) ?? null);
      notificacoesApi.marcarLida(n._id).catch(() => recarregar());
    }
    if (n.roteiroId) nav.navigate('RoteiroDetalhe', { id: n.roteiroId });
  };

  return (
    <FlatList
      style={s.tela}
      data={dados ?? []}
      keyExtractor={(n) => n._id}
      ListHeaderComponent={<View style={{ paddingHorizontal: 16 }}><Erro mensagem={erro} /></View>}
      ListEmptyComponent={carregando ? <Carregando /> : erro ? undefined : <Vazio texto="Sem notificações." />}
      refreshControl={<RefreshControl refreshing={carregando && !!dados} onRefresh={recarregar} />}
      renderItem={({ item }) => (
        <Pressable onPress={() => abrir(item)} style={[s.card, { borderLeftWidth: 4, borderLeftColor: item.lida ? cores.borda : cores.primaria }]}>
          <Text style={{ fontWeight: item.lida ? '500' : '700', color: cores.texto }}>{item.titulo}</Text>
          <Text style={{ color: cores.suave, marginTop: 4 }}>{item.corpo}</Text>
        </Pressable>
      )}
    />
  );
}
