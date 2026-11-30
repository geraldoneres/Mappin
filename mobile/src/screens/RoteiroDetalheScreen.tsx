import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { favoritosApi, roteirosApi, usersApi } from '../api';
import { useAuth } from '../auth/AuthContext';
import { Botao, Campo, Carregando, Erro, Estrelas, moeda, s, useCarregar } from '../components/ui';
import { cores } from '../theme';
import type { RootStackParams } from '../navigation';

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Erro inesperado.');

export default function RoteiroDetalheScreen({ route, navigation }: NativeStackScreenProps<RootStackParams, 'RoteiroDetalhe'>) {
  const { id } = route.params;
  const { usuario } = useAuth();
  const podeInteragir = usuario?.perfil === 'criador' || usuario?.perfil === 'planejador';

  const { dados: roteiro, erro, carregando, recarregar } = useCarregar(() => roteirosApi.obter(id), [id]);
  const { dados: avaliacoes, recarregar: recarregarAvaliacoes } = useCarregar(() => roteirosApi.avaliacoes(id), [id]);

  const [favorito, setFavorito] = useState(false);
  const [seguindo, setSeguindo] = useState(false);
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState('');
  const [msgErro, setMsgErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    if (!podeInteragir) return;
    favoritosApi.listar().then((l) => setFavorito(l.some((r) => r._id === id))).catch(() => {});
  }, [id, podeInteragir]);

  useEffect(() => {
    if (!roteiro || roteiro.autorId === usuario?.id) return;
    usersApi.perfil(roteiro.autorId).then((p) => setSeguindo(!!p.seguindo)).catch(() => {});
  }, [roteiro, usuario?.id]);

  if (carregando && !roteiro) return <Carregando />;
  if (!roteiro) return <View style={s.centro}><Erro mensagem={erro ?? 'Roteiro não encontrado.'} /></View>;

  const ehAutor = roteiro.autorId === usuario?.id;

  const executar = async (fn: () => Promise<void>) => {
    setMsgErro(null);
    setOcupado(true);
    try {
      await fn();
    } catch (e) {
      setMsgErro(msg(e));
    } finally {
      setOcupado(false);
    }
  };

  const alternarFavorito = () =>
    executar(async () => {
      if (favorito) await favoritosApi.desfavoritar(id);
      else await favoritosApi.favoritar(id);
      setFavorito(!favorito);
      recarregar();
    });

  const alternarSeguir = () =>
    executar(async () => {
      if (seguindo) await usersApi.deixarDeSeguir(roteiro.autorId);
      else await usersApi.seguir(roteiro.autorId);
      setSeguindo(!seguindo);
    });

  const duplicar = () =>
    executar(async () => {
      await roteirosApi.duplicar(id);
      Alert.alert('Pronto', 'Cópia criada em "Meus roteiros".');
    });

  const avaliar = () =>
    executar(async () => {
      await roteirosApi.avaliar(id, nota, comentario.trim());
      setComentario('');
      recarregar();
      recarregarAvaliacoes();
    });

  const remover = () =>
    Alert.alert('Remover roteiro', 'Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: () =>
          executar(async () => {
            await roteirosApi.remover(id);
            navigation.goBack();
          }),
      },
    ]);

  return (
    <ScrollView style={s.tela} contentContainerStyle={s.conteudo}>
      <Text style={s.titulo}>{roteiro.titulo}</Text>
      <Text style={{ color: cores.primaria, fontSize: 16 }}>{roteiro.destino}</Text>
      <Text style={{ color: cores.suave, marginVertical: 6 }}>
        {roteiro.duracao} dias · {moeda(roteiro.orcamento)}
        {roteiro.estilo ? ` · ${roteiro.estilo}` : ''} · ♥ {roteiro.totalFavoritos}
      </Text>
      <Estrelas nota={roteiro.avaliacaoMedia} total={roteiro.totalAvaliacoes} />
      <Pressable onPress={() => navigation.navigate('PerfilUsuario', { id: roteiro.autorId })}>
        <Text style={{ color: cores.primaria, marginTop: 8 }}>por {roteiro.autorNome}</Text>
      </Pressable>

      <Erro mensagem={msgErro} />

      {podeInteragir && (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
          <Botao titulo={favorito ? '♥ Favoritado' : '♡ Favoritar'} variante={favorito ? 'primario' : 'secundario'} onPress={alternarFavorito} desabilitado={ocupado} style={{ flexGrow: 1 }} />
          <Botao titulo="Duplicar" variante="secundario" onPress={duplicar} desabilitado={ocupado} style={{ flexGrow: 1 }} />
          {!ehAutor && (
            <Botao titulo={seguindo ? 'Seguindo' : 'Seguir autor'} variante="secundario" onPress={alternarSeguir} desabilitado={ocupado} style={{ flexGrow: 1 }} />
          )}
        </View>
      )}

      {(roteiro.etapas ?? []).map((e) => (
        <View key={e.dia} style={[s.card, { marginHorizontal: 0 }]}>
          <Text style={s.cardTitulo}>Dia {e.dia}</Text>
          {e.atividades.map((a, i) => (
            <Text key={i} style={{ marginTop: 4, color: cores.texto }}>• {a}</Text>
          ))}
          {!!e.dicas?.length && (
            <Text style={{ marginTop: 8, color: cores.suave }}>Dicas: {e.dicas.join(' · ')}</Text>
          )}
          {!!e.pontos?.length && (
            <Text style={{ marginTop: 8, color: cores.suave }}>📍 {e.pontos.map((p) => p.nome).join(' → ')}</Text>
          )}
          {e.fotos?.map((f) => (
            <Image key={f} source={{ uri: f }} style={{ height: 180, borderRadius: 8, marginTop: 8 }} />
          ))}
        </View>
      ))}

      <Text style={s.secao}>Avaliações</Text>
      {(avaliacoes ?? []).length === 0 && <Text style={{ color: cores.suave }}>Ainda sem avaliações.</Text>}
      {(avaliacoes ?? []).map((a) => (
        <View key={a._id} style={[s.card, { marginHorizontal: 0 }]}>
          <Text style={{ fontWeight: '700' }}>{a.usuarioNome}</Text>
          <Estrelas nota={a.nota} />
          {!!a.comentario && <Text style={{ marginTop: 4 }}>{a.comentario}</Text>}
        </View>
      ))}

      {podeInteragir && !ehAutor && (
        <>
          <Text style={s.secao}>Sua avaliação</Text>
          <View style={{ flexDirection: 'row', marginBottom: 8 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} onPress={() => setNota(n)}>
                <Text style={{ fontSize: 32, color: n <= nota ? cores.estrela : cores.borda }}>★</Text>
              </Pressable>
            ))}
          </View>
          <Campo rotulo="Comentário (opcional)" value={comentario} onChangeText={setComentario} multiline autoCapitalize="sentences" />
          <Botao titulo="Enviar avaliação" onPress={avaliar} carregando={ocupado} />
        </>
      )}

      {ehAutor && <Botao titulo="Remover roteiro" variante="perigo" onPress={remover} style={{ marginTop: 24 }} />}
    </ScrollView>
  );
}
