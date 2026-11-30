import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from './auth/AuthContext';
import { Carregando } from './components/ui';
import { cores } from './theme';
import { EsqueciSenhaScreen, LoginScreen, RegistrarScreen } from './screens/AuthScreens';
import {
  ExplorarScreen,
  FavoritosScreen,
  FeedScreen,
  MeusRoteirosScreen,
  NotificacoesScreen,
} from './screens/ListaScreens';
import RoteiroDetalheScreen from './screens/RoteiroDetalheScreen';
import CriarRoteiroScreen from './screens/CriarRoteiroScreen';
import { PerfilScreen, PerfilUsuarioScreen } from './screens/PerfilScreens';

export type AuthStackParams = { Login: undefined; Registrar: undefined; EsqueciSenha: undefined };
export type RootStackParams = {
  Tabs: undefined;
  RoteiroDetalhe: { id: string };
  PerfilUsuario: { id: string };
  CriarRoteiro: undefined;
  MeusRoteiros: undefined;
  Notificacoes: undefined;
};

const Auth = createNativeStackNavigator<AuthStackParams>();
const Root = createNativeStackNavigator<RootStackParams>();
const Tab = createBottomTabNavigator();

const icone = (emoji: string) => ({ focused }: { focused: boolean }) => (
  <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>
);

const cabecalho = {
  headerStyle: { backgroundColor: cores.fundo },
  headerTintColor: cores.texto,
  headerTitleStyle: { fontWeight: '800' as const },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: cores.fundo },
};

function Tabs() {
  const { usuario } = useAuth();
  const planeja = usuario?.perfil !== 'moderador';
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: cores.primaria,
        tabBarInactiveTintColor: cores.suave,
        tabBarStyle: { backgroundColor: cores.cartao, borderTopColor: cores.borda, height: 64, paddingTop: 6 },
        tabBarLabelStyle: { fontWeight: '600', fontSize: 11 },
        headerStyle: { backgroundColor: cores.fundo },
        headerTitleStyle: { fontWeight: '800' },
        headerShadowVisible: false,
      }}
    >
      <Tab.Screen name="Explorar" component={ExplorarScreen} options={{ tabBarIcon: icone('🧭') }} />
      {planeja && <Tab.Screen name="Feed" component={FeedScreen} options={{ tabBarIcon: icone('📰') }} />}
      {planeja && <Tab.Screen name="Favoritos" component={FavoritosScreen} options={{ tabBarIcon: icone('♥') }} />}
      <Tab.Screen name="Perfil" component={PerfilScreen} options={{ tabBarIcon: icone('👤') }} />
    </Tab.Navigator>
  );
}

export default function Navegacao() {
  const { usuario, carregando } = useAuth();
  if (carregando) return <Carregando />;

  return (
    <NavigationContainer>
      {usuario ? (
        <Root.Navigator screenOptions={cabecalho}>
          <Root.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
          <Root.Screen name="RoteiroDetalhe" component={RoteiroDetalheScreen} options={{ title: 'Roteiro' }} />
          <Root.Screen name="PerfilUsuario" component={PerfilUsuarioScreen} options={{ title: 'Perfil' }} />
          <Root.Screen name="CriarRoteiro" component={CriarRoteiroScreen} options={{ title: 'Novo roteiro' }} />
          <Root.Screen name="MeusRoteiros" component={MeusRoteirosScreen} options={{ title: 'Meus roteiros' }} />
          <Root.Screen name="Notificacoes" component={NotificacoesScreen} options={{ title: 'Notificações' }} />
        </Root.Navigator>
      ) : (
        <Auth.Navigator screenOptions={cabecalho}>
          <Auth.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Auth.Screen name="Registrar" component={RegistrarScreen} options={{ title: 'Criar conta' }} />
          <Auth.Screen name="EsqueciSenha" component={EsqueciSenhaScreen} options={{ title: 'Recuperar senha' }} />
        </Auth.Navigator>
      )}
    </NavigationContainer>
  );
}
