# 📱 Mappin Mobile

Aplicativo do **Mappin** para Android e iOS, feito em **React Native com Expo e TypeScript**. Ele consome a mesma API REST do [backend](../backend) (prefixo `/api/v1`) usada pelo site, então os usuários, roteiros e notificações são os mesmos nas duas interfaces.

## Funcionalidades

- Cadastro, login e recuperação de senha (o token JWT fica guardado no armazenamento seguro do aparelho, com `expo-secure-store`)
- Explorar e buscar roteiros por texto, com ordenação; detalhe do roteiro com etapas e avaliações
- Favoritar, duplicar e avaliar roteiros
- Seguir criadores, perfil público do criador e feed com os roteiros de quem você segue
- Criar roteiro (perfil `criador`) com fotos por etapa, escolhidas na galeria
- Perfil próprio (edição de nome e bio), "Meus roteiros" e notificações

## 🧰 Tecnologias utilizadas

| Tecnologia | Versão | Para que é usada |
| :--- | :---: | :--- |
| React Native | 0.88 | Base do app: componentes nativos de Android e iOS escritos em React |
| React | 19.3 | Componentes, estado (`useState`) e contexto (`useContext`) |
| Expo (SDK) | 58 | Ferramentas para rodar, testar e empacotar o app sem configurar Android Studio ou Xcode |
| TypeScript | 6.0 | Tipagem estática do código, no modo `strict` |
| React Navigation | 7 | Navegação nativa: pilha (`native-stack`) e abas inferiores (`bottom-tabs`) |
| expo-secure-store | 58 | Guarda o token de login no cofre seguro do aparelho (Keychain no iOS, Keystore no Android) |
| expo-image-picker | 58 | Escolha de fotos da galeria para as etapas do roteiro |
| react-native-safe-area-context | 5 | Respeita o notch e as bordas da tela de cada aparelho |
| react-native-screens | 4 | Telas nativas, mais leves, para a navegação |
| expo-status-bar | 58 | Controle da barra de status do sistema |
| Fetch API | nativa | Chamadas HTTP à API, centralizadas em `src/api/client.ts` |

## ✅ Pré-requisitos

- **Node.js 20 ou mais novo** (confira com `node -v`)
- **Backend do Mappin rodando**, com o banco MongoDB (veja o passo 1)
- Uma destas formas de abrir o app:
  - o app **Expo Go** no celular (Play Store ou App Store), na **mesma rede Wi-Fi** do computador; ou
  - um **emulador Android** (Android Studio) ou o **iOS Simulator** (somente macOS)

## 🚀 Como inicializar o projeto

### 1. Subir o backend e criar os dados de teste

Com o Docker Desktop aberto, a partir da raiz do repositório:

```bash
cd src
docker compose up -d --build mongo api
cd backend
npm install
npm run seed:demo
```

O `seed:demo` cria usuários e roteiros de exemplo. Todos os usuários usam a senha `12345678`:

| E-mail | Perfil |
| :--- | :--- |
| `ana@mappin.com`, `bruno@mappin.com`, `carla@mappin.com` | criador |
| `diego@mappin.com`, `elisa@mappin.com` | planejador |

Para testar como moderador: `npm run seed:moderador -- mod@mappin.app senhaMod123 Moderador`.

### 2. Instalar as dependências do app

```bash
cd src/mobile
npm install
```

### 3. Configurar o endereço da API

Copie o modelo de variáveis de ambiente:

```bash
cp .env.example .env        # no Windows (cmd): copy .env.example .env
```

E ajuste a variável `EXPO_PUBLIC_API_URL` conforme onde o app vai rodar:

| Onde o app roda | Valor de `EXPO_PUBLIC_API_URL` |
| :--- | :--- |
| Celular físico com Expo Go | `http://<IP-do-computador>:3000/api/v1` |
| Emulador Android | `http://10.0.2.2:3000/api/v1` (já é o padrão, pode deixar sem `.env`) |
| iOS Simulator ou navegador | `http://localhost:3000/api/v1` (já é o padrão) |

Para descobrir o IP do computador: `ipconfig` no Windows (campo "Endereço IPv4" do adaptador Wi-Fi) ou `ifconfig` no macOS/Linux. Para conferir se o celular enxerga a API, abra `http://<IP-do-computador>:3000/docs` no navegador do celular: deve aparecer o Swagger.

O celular não pode usar `localhost`, porque para ele `localhost` é o próprio celular.

### 4. Rodar o app

```bash
npx expo start
```

Aparece um QR code no terminal:

- **Android:** abra o Expo Go e toque em **Scan QR code**
- **iPhone:** aponte a câmera para o QR code e toque no aviso
- **Emulador Android:** com o emulador aberto, aperte `a` no terminal
- **iOS Simulator:** aperte `i` no terminal (somente macOS)

Depois de mudar o `.env`, reinicie limpando o cache: `npx expo start -c`.

### 5. Parar

Aperte `Ctrl + C` no terminal do Expo. Para desligar o backend: `docker compose down` dentro de `src`.

## 📜 Scripts disponíveis

| Comando | O que faz |
| :--- | :--- |
| `npm start` | Inicia o servidor do Expo (o mesmo que `npx expo start`) |
| `npm run android` | Inicia e abre no emulador ou aparelho Android |
| `npm run ios` | Inicia e abre no iOS Simulator |
| `npm run web` | Inicia a versão web (requer instalar antes `npx expo install react-dom react-native-web`) |
| `npx tsc --noEmit` | Verifica os tipos do TypeScript sem gerar arquivos |

## ⚙️ Variáveis de ambiente

| Variável | Descrição | Padrão |
| :--- | :--- | :--- |
| `EXPO_PUBLIC_API_URL` | URL base da API, incluindo o prefixo `/api/v1` | `http://10.0.2.2:3000/api/v1` no Android, `http://localhost:3000/api/v1` nos demais |

O prefixo `EXPO_PUBLIC_` é obrigatório para o Expo disponibilizar a variável dentro do app. O arquivo `.env` não vai para o Git; cada pessoa cria o seu a partir do `.env.example`.

## 🗂️ Estrutura do projeto

```
src/mobile/
├── App.tsx                    # raiz: provedores (SafeArea e autenticação) e navegação
├── index.ts                   # ponto de entrada registrado no Expo
├── app.json                   # configuração do Expo (nome, ícones, plugins)
├── .env.example               # modelo das variáveis de ambiente
└── src/
    ├── config.ts              # monta a URL da API a partir do .env ou do padrão por plataforma
    ├── theme.ts               # paleta de cores do app
    ├── navigation.tsx         # pilhas de autenticação e do app, e abas inferiores
    ├── api/
    │   ├── client.ts          # cliente HTTP: token JWT, erros, falta de conexão, sessão expirada
    │   ├── index.ts           # uma função por rota da API, agrupadas por recurso
    │   └── types.ts           # tipos TypeScript das respostas da API
    ├── auth/
    │   └── AuthContext.tsx    # login, cadastro, logout e token no armazenamento seguro
    ├── components/
    │   └── ui.tsx             # componentes compartilhados (Campo, Botao, Erro, Carregando)
    └── screens/               # telas do app
```

### Telas e navegação

| Fluxo | Telas |
| :--- | :--- |
| Sem login (pilha de autenticação) | Login, Criar conta, Recuperar senha |
| Abas inferiores | Explorar, Feed, Favoritos, Perfil (Feed e Favoritos ficam ocultos para o moderador) |
| Abertas a partir das abas | Detalhe do roteiro, Perfil do criador, Novo roteiro, Meus roteiros, Notificações |

## 🔌 Integração com a API

- Todas as chamadas passam por `src/api/client.ts`, que coloca o cabeçalho `Authorization: Bearer <token>` automaticamente e transforma as mensagens de erro da API em textos exibidos ao usuário.
- Sem conexão com o servidor, o app mostra "Não foi possível conectar ao servidor. Verifique sua conexão e a URL da API."
- Se a API responder `401` (token expirado ou inválido), o app encerra a sessão e volta para o login.
- Ao abrir o app, o token salvo no `expo-secure-store` é lido e o usuário continua logado, sem digitar a senha de novo.

## 🛠️ Problemas comuns

| Problema | Solução |
| :--- | :--- |
| "Não foi possível conectar ao servidor" | Confira o IP no `.env`, se o backend está rodando e se o celular abre `http://<IP>:3000/docs`. Depois rode `npx expo start -c` |
| Funciona no PC, mas não no celular | Permita o Node.js e o Docker no Firewall do Windows em redes privadas, e deixe a rede Wi-Fi como Privada |
| "You're signed in to Expo CLI ... but not signed in to Expo Go" | Faça login no app Expo Go com a mesma conta do terminal, ou rode `npx expo logout` antes do `npx expo start` |
| QR code não conecta (rede da faculdade) | Rode `npx expo start --tunnel` |
| "Project is incompatible with this version of Expo Go" | Atualize o Expo Go na loja para a versão do SDK do projeto |
| "E-mail ou senha inválidos" com os usuários de teste | Rode `npm run seed:demo` na pasta `src/backend` |

## 🧪 Testes

A verificação de tipos é feita com `npx tsc --noEmit`. A estratégia de testes do app e os resultados estão em [docs/frontend-mobile.md](../../docs/frontend-mobile.md), seção 4.
