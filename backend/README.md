# 📦 Módulo de Backend (APIs)

API REST do **Mappin**, construída com **Node.js 22, NestJS 11, MongoDB 7 e Mongoose**. A justificativa das escolhas, o modelo de dados, os endpoints e a segurança estão documentados em [docs/backend-apis.md](../../docs/backend-apis.md).

## 🧪 Testando as rotas pelo Swagger

Com a API no ar, abra **http://localhost:3000/docs**. Todas as rotas aparecem agrupadas por assunto, com exemplos de corpo já preenchidos:

1. Em **Autenticação**, abra `POST /users/register`, clique em **Try it out** e **Execute**. A resposta traz o `token`.
2. Clique em **Authorize** (cadeado no topo), cole o token e confirme. Ele fica salvo ao recarregar a página.
3. Rotas com cadeado (criar roteiro, avaliar, favoritar, seguir, denunciar, upload etc.) passam a funcionar. O upload de foto tem um seletor de arquivo em `POST /media/upload`.

Dica: registre um `criador` para criar roteiros e um `planejador` (em outro navegador ou trocando o token) para duplicar, avaliar, favoritar e seguir o criador. A especificação em JSON está em `/docs-json` e pode ser importada no Postman ou Insomnia.

Para testar a **recuperação de senha** pelo Swagger, chame `POST /auth/esqueci-senha` e veja o link com o token no log da API (`docker compose logs -f api`); depois use esse token em `POST /auth/redefinir-senha`.

## Estrutura

```
src/backend/
├── src/
│   ├── main.ts                 # bootstrap, prefixo /api/v1, validação global, Swagger
│   ├── app.module.ts           # conexão com o MongoDB e módulos de domínio
│   ├── common/auth.ts          # RBAC (guard de perfis), decorators, validação de ObjectId
│   ├── auth/                   # cadastro, login, estratégia JWT e recuperação de senha (RF-014)
│   ├── users/                  # perfil, preferências e contadores de seguidores
│   ├── roteiros/               # CRUD, busca com filtros, feed (RF-013) e duplicação
│   ├── avaliacoes/             # notas, comentários e média
│   ├── favoritos/              # favoritar (idempotente)
│   ├── seguidores/             # seguir/deixar de seguir criadores (RF-013)
│   ├── denuncias/              # denúncia e moderação
│   ├── media/                  # upload de fotos
│   └── notificacoes/           # notificações persistidas
├── scripts/
│   ├── seed-moderador.ts       # cria/atualiza um usuário moderador
│   └── smoke-test.sh           # teste de integração contra a API no ar
├── Dockerfile
(docker-compose.yml fica em src/ e sobe API + MongoDB + frontend)
```

Cada módulo segue as camadas *controller* (HTTP), *service* (regras de negócio) e *schema* (modelo Mongoose). Os dados são sempre gravados e lidos do MongoDB, sem respostas simuladas.

## 🛠️ Como Executar a Aplicação

1. **Requisitos Prévios**: Docker com Docker Compose. Para rodar fora do Docker, Node.js 22+ e um MongoDB acessível.
2. **Com Docker (recomendado)**:
   ```bash
   cd src/backend
   cd .. && docker compose up -d --build   # a partir de src/
   ```
   A API responde em `http://localhost:3000/api/v1` e a documentação Swagger em `http://localhost:3000/docs`.
3. **Sem Docker (desenvolvimento)**:
   ```bash
   cd src/backend
   cp .env.example .env         # ajuste JWT_SECRET e MONGODB_URI
   npm install
   npm run dev                  # recarrega ao salvar
   ```
4. **Testes**:
   ```bash
   npm run test                 # unitários (Jest)
   npm run test:cov             # com cobertura
   RECUPERACAO_RETORNAR_TOKEN=true docker compose up -d --build   # a partir de src/
   ./scripts/smoke-test.sh      # integração, com a API no ar
   ```
5. **Criar um moderador** (o cadastro público só permite `criador` e `planejador`):
   ```bash
   npm run seed:moderador -- mod@mappin.app senhaMod123 Moderador
   ```

## ⚙️ Variáveis de Ambiente

| Variável | Descrição | Padrão |
| :--- | :--- | :--- |
| `PORT` | Porta da API | `3000` |
| `MONGODB_URI` | String de conexão do MongoDB | `mongodb://localhost:27017/mappin` |
| `JWT_SECRET` | Segredo de assinatura do JWT (obrigatório) | sem padrão |
| `JWT_EXPIRES_IN` | Validade do token | `1h` |
| `PUBLIC_URL` | URL pública usada nos links de upload | `http://localhost:3000` |
| `FRONTEND_URL` | Endereço do front usado no link de redefinição de senha | `http://localhost:3001` |
| `RECUPERACAO_RETORNAR_TOKEN` | `true` devolve o token de recuperação na resposta, **só para o teste de integração local**; ignorada com `NODE_ENV=production` | `false` |

No `docker-compose.yml` o `JWT_SECRET` tem um valor apenas para desenvolvimento local; em qualquer ambiente real defina um segredo longo e aleatório.
