import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { authApi } from '../api';
import { useAuth } from '../auth/AuthContext';
import { Botao, Campo, Erro, s } from '../components/ui';
import { cores } from '../theme';
import type { AuthStackParams } from '../navigation';

function Casca({ children }: { children: React.ReactNode }) {
  return (
    <KeyboardAvoidingView style={s.tela} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[s.conteudo, { paddingTop: 72, paddingHorizontal: 24 }]} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Erro inesperado.');

export function LoginScreen({ navigation }: NativeStackScreenProps<AuthStackParams, 'Login'>) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const entrar = async () => {
    setErro(null);
    setEnviando(true);
    try {
      await login(email.trim(), senha);
    } catch (e) {
      setErro(msg(e));
      setEnviando(false);
    }
  };

  return (
    <Casca>
      <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
        <Text style={{ fontSize: 28 }}>🧭</Text>
      </View>
      <Text style={[s.titulo, { fontSize: 36 }]}>Mappin</Text>
      <Text style={{ color: cores.suave, marginBottom: 28, fontSize: 16, lineHeight: 23 }}>Descubra e compartilhe roteiros feitos por quem já esteve lá.</Text>
      <Campo rotulo="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" />
      <Campo rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry />
      <Erro mensagem={erro} />
      <Botao titulo="Entrar" onPress={entrar} carregando={enviando} desabilitado={!email || !senha} />
      <Pressable onPress={() => navigation.navigate('EsqueciSenha')} style={{ marginTop: 16, alignItems: 'center' }}>
        <Text style={{ color: cores.primaria }}>Esqueci minha senha</Text>
      </Pressable>
      <Botao titulo="Criar conta" variante="secundario" onPress={() => navigation.navigate('Registrar')} style={{ marginTop: 24 }} />
    </Casca>
  );
}

export function RegistrarScreen() {
  const { registrar } = useAuth();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [perfil, setPerfil] = useState<'criador' | 'planejador'>('planejador');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const criar = async () => {
    setErro(null);
    setEnviando(true);
    try {
      await registrar({ nome: nome.trim(), email: email.trim(), senha, perfil });
    } catch (e) {
      setErro(msg(e));
      setEnviando(false);
    }
  };

  return (
    <Casca>
      <Campo rotulo="Nome" value={nome} onChangeText={setNome} autoCapitalize="words" />
      <Campo rotulo="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <Campo rotulo="Senha (mín. 8 caracteres)" value={senha} onChangeText={setSenha} secureTextEntry />
      <Text style={s.rotulo}>Eu quero...</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        <Botao titulo="Planejar viagens" variante={perfil === 'planejador' ? 'primario' : 'secundario'} onPress={() => setPerfil('planejador')} style={{ flex: 1 }} />
        <Botao titulo="Criar roteiros" variante={perfil === 'criador' ? 'primario' : 'secundario'} onPress={() => setPerfil('criador')} style={{ flex: 1 }} />
      </View>
      <Erro mensagem={erro} />
      <Botao titulo="Cadastrar" onPress={criar} carregando={enviando} desabilitado={!nome || !email || senha.length < 8} />
    </Casca>
  );
}

export function EsqueciSenhaScreen({ navigation }: NativeStackScreenProps<AuthStackParams, 'EsqueciSenha'>) {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [etapa, setEtapa] = useState<'email' | 'token'>('email');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const solicitar = async () => {
    setErro(null);
    setEnviando(true);
    try {
      await authApi.esqueciSenha(email.trim());
      setEtapa('token');
    } catch (e) {
      setErro(msg(e));
    } finally {
      setEnviando(false);
    }
  };

  const redefinir = async () => {
    setErro(null);
    setEnviando(true);
    try {
      await authApi.redefinirSenha(token.trim(), novaSenha);
      Alert.alert('Pronto', 'Senha redefinida. Faça login com a nova senha.');
      navigation.navigate('Login');
    } catch (e) {
      setErro(msg(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Casca>
      {etapa === 'email' ? (
        <>
          <Text style={{ color: cores.suave, marginBottom: 16 }}>Informe seu e-mail para receber o link de recuperação.</Text>
          <Campo rotulo="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" />
          <Erro mensagem={erro} />
          <Botao titulo="Enviar" onPress={solicitar} carregando={enviando} desabilitado={!email} />
          <Pressable onPress={() => setEtapa('token')} style={{ marginTop: 16, alignItems: 'center' }}>
            <Text style={{ color: cores.primaria }}>Já tenho o código</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={{ color: cores.suave, marginBottom: 16 }}>Cole o código recebido por e-mail e defina a nova senha.</Text>
          <Campo rotulo="Código (token)" value={token} onChangeText={setToken} />
          <Campo rotulo="Nova senha" value={novaSenha} onChangeText={setNovaSenha} secureTextEntry />
          <Erro mensagem={erro} />
          <Botao titulo="Redefinir senha" onPress={redefinir} carregando={enviando} desabilitado={token.length < 64 || novaSenha.length < 8} />
        </>
      )}
    </Casca>
  );
}
