import React, { useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { mediaApi, roteirosApi } from '../api';
import { Botao, Campo, Erro, s } from '../components/ui';
import { cores } from '../theme';
import type { RootStackParams } from '../navigation';

interface EtapaForm {
  atividades: string;
  dicas: string;
  foto?: string;
}

const linhas = (t: string) => t.split('\n').map((l) => l.trim()).filter(Boolean);

export default function CriarRoteiroScreen({ navigation }: NativeStackScreenProps<RootStackParams, 'CriarRoteiro'>) {
  const [titulo, setTitulo] = useState('');
  const [destino, setDestino] = useState('');
  const [duracao, setDuracao] = useState('');
  const [orcamento, setOrcamento] = useState('');
  const [estilo, setEstilo] = useState('');
  const [etapas, setEtapas] = useState<EtapaForm[]>([{ atividades: '', dicas: '' }]);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const alterar = (i: number, parte: Partial<EtapaForm>) =>
    setEtapas((l) => l.map((e, idx) => (idx === i ? { ...e, ...parte } : e)));

  const escolherFoto = async (i: number) => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.3 }); 
    if (!r.canceled) alterar(i, { foto: r.assets[0].uri });
  };

  const publicar = async () => {
    setErro(null);
    setEnviando(true);
    try {
      const etapasApi = [];
      for (let i = 0; i < etapas.length; i++) {
        const e = etapas[i];
        const fotos: string[] = [];
        if (e.foto) fotos.push((await mediaApi.upload(e.foto)).url);
        etapasApi.push({ dia: i + 1, atividades: linhas(e.atividades), dicas: linhas(e.dicas), fotos });
      }
      const criado = await roteirosApi.criar({
        titulo: titulo.trim(),
        destino: destino.trim(),
        duracao: parseInt(duracao, 10),
        orcamento: parseFloat(orcamento.replace(',', '.')),
        estilo: estilo.trim() || undefined,
        etapas: etapasApi,
      });
      navigation.replace('RoteiroDetalhe', { id: criado._id });
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado.');
      setEnviando(false);
    }
  };

  const valido = titulo.trim().length >= 3 && destino.trim().length >= 2 && parseInt(duracao, 10) >= 1 && parseFloat(orcamento.replace(',', '.')) >= 0;

  return (
    <ScrollView style={s.tela} contentContainerStyle={s.conteudo} keyboardShouldPersistTaps="handled">
      <Campo rotulo="Título" value={titulo} onChangeText={setTitulo} autoCapitalize="sentences" />
      <Campo rotulo="Destino" value={destino} onChangeText={setDestino} autoCapitalize="words" />
      <Campo rotulo="Duração (dias)" value={duracao} onChangeText={setDuracao} keyboardType="number-pad" />
      <Campo rotulo="Orçamento total (R$)" value={orcamento} onChangeText={setOrcamento} keyboardType="decimal-pad" />
      <Campo rotulo="Estilo (ex.: cultural, aventura)" value={estilo} onChangeText={setEstilo} />

      <Text style={s.secao}>Etapas</Text>
      {etapas.map((e, i) => (
        <View key={i} style={[s.card, { marginHorizontal: 0, marginTop: 0, marginBottom: 12 }]}>
          <Text style={s.cardTitulo}>Dia {i + 1}</Text>
          <Campo rotulo="Atividades (uma por linha)" value={e.atividades} onChangeText={(t) => alterar(i, { atividades: t })} multiline autoCapitalize="sentences" />
          <Campo rotulo="Dicas (uma por linha)" value={e.dicas} onChangeText={(t) => alterar(i, { dicas: t })} multiline autoCapitalize="sentences" />
          {e.foto && <Image source={{ uri: e.foto }} style={{ height: 140, borderRadius: 8, marginBottom: 8 }} />}
          <Botao titulo={e.foto ? 'Trocar foto' : 'Adicionar foto'} variante="secundario" onPress={() => escolherFoto(i)} />
          {etapas.length > 1 && i === etapas.length - 1 && (
            <Text style={{ color: cores.erro, marginTop: 10 }} onPress={() => setEtapas((l) => l.slice(0, -1))}>Remover este dia</Text>
          )}
        </View>
      ))}
      <Botao titulo="+ Adicionar dia" variante="secundario" onPress={() => setEtapas((l) => [...l, { atividades: '', dicas: '' }])} desabilitado={etapas.length >= 60} />

      <View style={{ marginTop: 24 }}>
        <Erro mensagem={erro} />
        <Botao titulo="Publicar roteiro" onPress={publicar} carregando={enviando} desabilitado={!valido} />
      </View>
    </ScrollView>
  );
}
