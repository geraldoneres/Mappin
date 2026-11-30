import React, { useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { usersApi } from '../api';
import { useAuth } from '../auth/AuthContext';
import { Botao, Campo, Carregando, Erro, RoteiroCard, s, useCarregar } from '../components/ui';
import { cores } from '../theme';
import type { RootStackParams } from '../navigation';

type Nav = { navigate: (rota: string, params?: object) => void };

export function PerfilScreen() {
  const { usuario, sair, atualizarUsuario } = useAuth();
  const nav = useNavigation<Nav>();
  const [nome, setNome] = useState(usuario?.nome ?? '');
  const [bio, setBio] = useState(usuario?.bio ?? '');
  const [msg, setMsg] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  if (!usuario) return null;

  const salvar = async () => {
    setErro(null);
    setMsg(null);
    setSalvando(true);
    try {
      atualizarUsuario(await usersApi.atualizar({ nome: nome.trim(), bio: bio.trim() }));
      setMsg('Perfil atualizado.');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <FlatList
      style={s.tela}
      data={[]}
      renderItem={() => null}
      ListHeaderComponent={
        <View style={s.conteudo}>
          <Text style={s.titulo}>{usuario.nome}</Text>
          <Text style={{ color: cores.suave, marginBottom: 16 }}>
            {usuario.email} · {usuario.perfil} · {usuario.totalSeguidores ?? 0} seguidores · {usuario.totalSeguindo ?? 0} seguindo
          </Text>

          <Campo rotulo="Nome" value={nome} onChangeText={setNome} autoCapitalize="words" />
          <Campo rotulo="Bio (até 300 caracteres)" value={bio} onChangeText={setBio} multiline maxLength={300} autoCapitalize="sentences" />
          <Erro mensagem={erro} />
          {msg && <Text style={{ color: cores.primaria, marginBottom: 12 }}>{msg}</Text>}
          <Botao titulo="Salvar perfil" onPress={salvar} carregando={salvando} />

          <View style={{ height: 16 }} />
          {usuario.perfil === 'criador' && <Botao titulo="Criar novo roteiro" onPress={() => nav.navigate('CriarRoteiro')} style={{ marginBottom: 8 }} />}
          {usuario.perfil !== 'moderador' && <Botao titulo="Meus roteiros" variante="secundario" onPress={() => nav.navigate('MeusRoteiros')} style={{ marginBottom: 8 }} />}
          <Botao titulo="Notificações" variante="secundario" onPress={() => nav.navigate('Notificacoes')} style={{ marginBottom: 8 }} />
          <Botao titulo="Sair" variante="perigo" onPress={sair} />
        </View>
      }
    />
  );
}

export function PerfilUsuarioScreen({ route, navigation }: NativeStackScreenProps<RootStackParams, 'PerfilUsuario'>) {
  const { id } = route.params;
  const { usuario } = useAuth();
  const { dados: perfil, erro, carregando, setDados } = useCarregar(() => usersApi.perfil(id), [id]);
  const { dados: roteiros } = useCarregar(() => usersApi.roteiros(id, 1, 30), [id]);
  const [ocupado, setOcupado] = useState(false);
  const [msgErro, setMsgErro] = useState<string | null>(null);

  if (carregando && !perfil) return <Carregando />;
  if (!perfil) return <View style={s.centro}><Erro mensagem={erro} /></View>;

  const podeSeguir = !perfil.ehDono && (usuario?.perfil === 'criador' || usuario?.perfil === 'planejador');

  const alternar = async () => {
    setOcupado(true);
    setMsgErro(null);
    try {
      if (perfil.seguindo) await usersApi.deixarDeSeguir(id);
      else await usersApi.seguir(id);
      setDados({
        ...perfil,
        seguindo: !perfil.seguindo,
        totalSeguidores: (perfil.totalSeguidores ?? 0) + (perfil.seguindo ? -1 : 1),
      });
    } catch (e) {
      setMsgErro(e instanceof Error ? e.message : 'Erro inesperado.');
    } finally {
      setOcupado(false);
    }
  };

  return (
    <FlatList
      style={s.tela}
      data={roteiros?.resultados ?? []}
      keyExtractor={(r) => r._id}
      renderItem={({ item }) => <RoteiroCard roteiro={item} onPress={() => navigation.push('RoteiroDetalhe', { id: item._id })} />}
      ListHeaderComponent={
        <View style={s.conteudo}>
          <Text style={s.titulo}>{perfil.nome}</Text>
          <Text style={{ color: cores.suave }}>
            {perfil.perfil} · {perfil.totalSeguidores ?? 0} seguidores · {perfil.roteirosPublicados ?? 0} roteiros
          </Text>
          {!!perfil.bio && <Text style={{ marginTop: 8 }}>{perfil.bio}</Text>}
          <Erro mensagem={msgErro} />
          {podeSeguir && (
            <Botao titulo={perfil.seguindo ? 'Seguindo' : 'Seguir'} variante={perfil.seguindo ? 'secundario' : 'primario'} onPress={alternar} carregando={ocupado} style={{ marginTop: 16 }} />
          )}
          <Text style={s.secao}>Roteiros</Text>
        </View>
      }
      contentContainerStyle={{ paddingBottom: 24 }}
    />
  );
}
