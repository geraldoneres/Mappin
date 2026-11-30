#!/usr/bin/env bash
# Teste de integração de ponta a ponta contra a API em execução (docker compose up).
# Uso: ./scripts/smoke-test.sh [URL_BASE]   (padrão: http://localhost:3000/api/v1)
# Para cobrir a redefinição de senha, suba a API com RECUPERACAO_RETORNAR_TOKEN=true.
set -u
B="${1:-http://localhost:3000/api/v1}"
SUF=$RANDOM
FALHAS=0

field() { node -pe "const r=JSON.parse(require('fs').readFileSync(0));$1"; }
req() { curl -s -H 'Content-Type: application/json' "$@"; }
code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
check() { # descrição esperado obtido
  if [ "$2" = "$3" ]; then echo "  ok   $1"; else echo "  FALHA $1 (esperado '$2', obtido '$3')"; FALHAS=$((FALHAS+1)); fi
}

echo "Autenticação"
TC=$(req -X POST $B/users/register -d "{\"nome\":\"Joao\",\"email\":\"joao$SUF@x.com\",\"senha\":\"senha1234\",\"perfil\":\"criador\"}" | field 'r.token')
req -X POST $B/users/register -d "{\"nome\":\"Maria\",\"email\":\"maria$SUF@x.com\",\"senha\":\"senha1234\",\"perfil\":\"planejador\"}" >/dev/null
TP=$(req -X POST $B/auth/login -d "{\"email\":\"maria$SUF@x.com\",\"senha\":\"senha1234\"}" | field 'r.token')
check "e-mail duplicado -> 409" 409 "$(code -X POST $B/users/register -H 'Content-Type: application/json' -d "{\"nome\":\"Joao\",\"email\":\"joao$SUF@x.com\",\"senha\":\"senha1234\",\"perfil\":\"criador\"}")"
check "senha errada -> 401" 401 "$(code -X POST $B/auth/login -H 'Content-Type: application/json' -d "{\"email\":\"maria$SUF@x.com\",\"senha\":\"errada123\"}")"
check "sem token -> 401" 401 "$(code $B/users/me)"
check "GET /users/me" "Maria" "$(curl -s $B/users/me -H "Authorization: Bearer $TP" | field 'r.nome')"

echo "Roteiros"
check "planejador não cria roteiro -> 403" 403 "$(code -X POST $B/roteiros -H "Authorization: Bearer $TP" -H 'Content-Type: application/json' -d '{"titulo":"abc","destino":"Lisboa","duracao":7,"orcamento":100,"etapas":[]}')"
ID=$(req -X POST $B/roteiros -H "Authorization: Bearer $TC" -d "{\"titulo\":\"7 dias em Lisboa $SUF\",\"destino\":\"Lisboa, Portugal\",\"duracao\":7,\"orcamento\":4500,\"estilo\":\"Cultural\",\"etapas\":[{\"dia\":1,\"atividades\":[\"Check-in\"],\"pontos\":[{\"nome\":\"Time Out Market\",\"lat\":38.7068,\"lng\":-9.1459}]}]}" | field 'r._id')
check "roteiro criado" 24 "${#ID}"
check "busca por filtros encontra o roteiro" 1 "$(curl -s "$B/roteiros?destino=lisboa&duracao=7&orcamentoMax=5000&estilo=cultural&q=$SUF" | field 'r.total')"
check "edição por não autor -> 403" 403 "$(code -X PATCH $B/roteiros/$ID -H "Authorization: Bearer $TP" -H 'Content-Type: application/json' -d '{"titulo":"hack"}')"

echo "Avaliações e favoritos"
check "nota inválida -> 400" 400 "$(code -X POST $B/roteiros/$ID/avaliacoes -H "Authorization: Bearer $TP" -H 'Content-Type: application/json' -d '{"nota":9}')"
check "autor não avalia o próprio -> 403" 403 "$(code -X POST $B/roteiros/$ID/avaliacoes -H "Authorization: Bearer $TC" -H 'Content-Type: application/json' -d '{"nota":5}')"
req -X POST $B/roteiros/$ID/avaliacoes -H "Authorization: Bearer $TP" -d '{"nota":5,"comentario":"Adorei!"}' >/dev/null
req -X POST $B/roteiros/$ID/avaliacoes -H "Authorization: Bearer $TP" -d '{"nota":3,"comentario":"Mudei de ideia"}' >/dev/null
check "reavaliar atualiza (média 3, 1 avaliação)" "3,1" "$(curl -s $B/roteiros/$ID | field 'r.avaliacaoMedia+","+r.totalAvaliacoes')"
code -X PUT $B/roteiros/$ID/favorito -H "Authorization: Bearer $TP" >/dev/null
code -X PUT $B/roteiros/$ID/favorito -H "Authorization: Bearer $TP" >/dev/null
check "favoritar é idempotente (1 favorito)" 1 "$(curl -s $B/roteiros/$ID | field 'r.totalFavoritos')"
check "lista de favoritos" 1 "$(curl -s $B/favoritos -H "Authorization: Bearer $TP" | field 'r.length')"
check "autor recebeu notificações" 3 "$(curl -s $B/notificacoes -H "Authorization: Bearer $TC" | field 'r.length')"

echo "Seguidores e feed (RF-013)"
JID=$(curl -s $B/users/me -H "Authorization: Bearer $TC" | field 'r.id')
MID=$(curl -s $B/users/me -H "Authorization: Bearer $TP" | field 'r.id')
check "feed sem token -> 401" 401 "$(code $B/roteiros/feed)"
check "seguir a si mesmo -> 400" 400 "$(code -X PUT $B/users/$JID/seguir -H "Authorization: Bearer $TC")"
check "seguir quem não é criador -> 400" 400 "$(code -X PUT $B/users/$MID/seguir -H "Authorization: Bearer $TC")"
check "seguir criador -> 204" 204 "$(code -X PUT $B/users/$JID/seguir -H "Authorization: Bearer $TP")"
code -X PUT $B/users/$JID/seguir -H "Authorization: Bearer $TP" >/dev/null
check "seguir é idempotente (1 seguidor)" 1 "$(curl -s $B/users/me -H "Authorization: Bearer $TC" | field 'r.totalSeguidores')"
check "lista de quem sigo" "Joao" "$(curl -s $B/users/me/seguindo -H "Authorization: Bearer $TP" | field 'r.map(u=>u.nome).join()')"
check "criador notificado do novo seguidor" 1 "$(curl -s $B/notificacoes -H "Authorization: Bearer $TC" | field "r.filter(n=>n.tipo==='novo_seguidor').length")"
req -X POST $B/roteiros -H "Authorization: Bearer $TC" -d "{\"titulo\":\"Fim de semana no Porto $SUF\",\"destino\":\"Porto, Portugal\",\"duracao\":2,\"orcamento\":900,\"etapas\":[]}" >/dev/null
check "feed traz os roteiros do criador seguido" 2 "$(curl -s $B/roteiros/feed -H "Authorization: Bearer $TP" | field 'r.total')"
check "seguidor notificado do novo roteiro" 1 "$(curl -s $B/notificacoes -H "Authorization: Bearer $TP" | field "r.filter(n=>n.tipo==='novo_roteiro').length")"
check "deixar de seguir -> 204" 204 "$(code -X DELETE $B/users/$JID/seguir -H "Authorization: Bearer $TP")"
check "feed vazio após deixar de seguir" 0 "$(curl -s $B/roteiros/feed -H "Authorization: Bearer $TP" | field 'r.total')"
check "contador volta a 0" 0 "$(curl -s $B/users/me -H "Authorization: Bearer $TC" | field 'r.totalSeguidores')"

echo "Duplicação, denúncia e moderação"
check "duplicar cria cópia do usuário" "Maria" "$(curl -s -X POST $B/roteiros/$ID/duplicar -H "Authorization: Bearer $TP" | field 'r.autorNome')"
DEN=$(req -X POST $B/roteiros/$ID/denuncias -H "Authorization: Bearer $TP" -d '{"motivo":"spam"}' | field 'r._id')
check "denúncia duplicada -> 409" 409 "$(code -X POST $B/roteiros/$ID/denuncias -H "Authorization: Bearer $TP" -H 'Content-Type: application/json' -d '{"motivo":"spam"}')"
check "usuário comum não acessa moderação -> 403" 403 "$(code $B/moderacao/denuncias -H "Authorization: Bearer $TP")"

echo "Mídia"
check "upload sem token -> 401" 401 "$(code -X POST "$B/media/upload")"

ARQ_IMAGEM="$(cygpath -w /tmp/mappin-smoke.png)"
printf '\x89PNG\r\n\x1a\n' > /tmp/mappin-smoke.png

check "upload de imagem -> 201" 201 "$(code -X POST "$B/media/upload" -H "Authorization: Bearer $TC" -F "file=@$ARQ_IMAGEM;type=image/png")"

check "upload de tipo inválido -> 400" 400 "$(code -X POST "$B/media/upload" -H "Authorization: Bearer $TC" -F "file=@$ARQ_IMAGEM;type=text/plain")"

echo "Perfil do usuário (RF-015)"

# Atualizar biografia e foto de perfil
check "atualizar biografia e foto -> 200" 200 "$(code \
  -X PATCH "$B/users/me" \
  -H "Authorization: Bearer $TP" \
  -H 'Content-Type: application/json' \
  -d '{"bio":"Apaixonada por viagens","fotoPerfilUrl":"https://example.com/foto.jpg"}')"

# Verificar se os campos foram persistidos
check "biografia persistida" "Apaixonada por viagens" "$(curl -s "$B/users/me" \
  -H "Authorization: Bearer $TP" | field 'r.bio')"

check "foto de perfil persistida" "https://example.com/foto.jpg" "$(curl -s "$B/users/me" \
  -H "Authorization: Bearer $TP" | field 'r.fotoPerfilUrl')"

# Atualizar apenas a biografia e verificar se a foto foi preservada
check "atualizar somente biografia -> 200" 200 "$(code \
  -X PATCH "$B/users/me" \
  -H "Authorization: Bearer $TP" \
  -H 'Content-Type: application/json' \
  -d '{"bio":"Nova biografia"}')"

check "foto preservada após atualizar biografia" "https://example.com/foto.jpg" "$(curl -s "$B/users/me" \
  -H "Authorization: Bearer $TP" | field 'r.fotoPerfilUrl')"

# Biografia acima do limite de 300 caracteres
BIO_LONGA=$(node -e "process.stdout.write('a'.repeat(301))")
check "biografia acima de 300 caracteres -> 400" 400 "$(code \
  -X PATCH "$B/users/me" \
  -H "Authorization: Bearer $TP" \
  -H 'Content-Type: application/json' \
  -d "{\"bio\":\"$BIO_LONGA\"}")"

# URL inválida
check "URL inválida -> 400" 400 "$(code \
  -X PATCH "$B/users/me" \
  -H "Authorization: Bearer $TP" \
  -H 'Content-Type: application/json' \
  -d '{"fotoPerfilUrl":"nao-e-uma-url"}')"

echo "Perfil público (RF-016)"
check "perfil público sem token -> 200" 200 "$(code $B/users/$JID)"
check "perfil traz o nome" "Joao" "$(curl -s $B/users/$JID | field 'r.nome')"
check "perfil não expõe e-mail nem senha" true "$(curl -s $B/users/$JID | field "r.email===undefined&&r.senhaHash===undefined&&r.preferencias===undefined")"
check "contagem de roteiros publicados" 2 "$(curl -s $B/users/$JID | field 'r.totalRoteirosPublicados')"
check "visitante: ehDono=false, seguindo=false" "false,false" "$(curl -s $B/users/$JID | field 'r.ehDono+","+r.seguindo')"
check "dono vendo o próprio perfil: ehDono=true" true "$(curl -s $B/users/$JID -H "Authorization: Bearer $TC" | field 'r.ehDono')"
check "token inválido não bloqueia o perfil -> 200" 200 "$(code $B/users/$JID -H 'Authorization: Bearer token-invalido')"
check "seguir para testar seguindo=true -> 204" 204 "$(code -X PUT $B/users/$JID/seguir -H "Authorization: Bearer $TP")"
check "seguidor logado: seguindo=true" true "$(curl -s $B/users/$JID -H "Authorization: Bearer $TP" | field 'r.seguindo')"
code -X DELETE $B/users/$JID/seguir -H "Authorization: Bearer $TP" >/dev/null
check "id inexistente -> 404" 404 "$(code $B/users/000000000000000000000000)"
check "id malformado -> 404" 404 "$(code $B/users/abc)"
check "/users/me não é capturado por :id" "Maria" "$(curl -s $B/users/me -H "Authorization: Bearer $TP" | field 'r.nome')"
check "roteiros do perfil: total 2" 2 "$(curl -s $B/users/$JID/roteiros | field 'r.total')"
check "paginação limit=1 -> 1 item, total 2" "1,2" "$(curl -s "$B/users/$JID/roteiros?page=1&limit=1" | field 'r.resultados.length+","+r.total')"
check "roteiros do perfil trazem autorNome e _id" "Joao,true" "$(curl -s "$B/users/$JID/roteiros" | field 'r.resultados[0].autorNome+","+(typeof r.resultados[0]._id==="string")')"
check "roteiros do perfil de usuário inexistente -> 404" 404 "$(code $B/users/000000000000000000000000/roteiros)"

echo "Recuperação de senha (RF-014)"
check "e-mail inexistente também -> 202" 202 "$(code -X POST $B/auth/esqueci-senha -H 'Content-Type: application/json' -d '{"email":"ninguem@x.com"}')"
check "e-mail inválido -> 400" 400 "$(code -X POST $B/auth/esqueci-senha -H 'Content-Type: application/json' -d '{"email":"nao-e-email"}')"
check "token inválido -> 400" 400 "$(code -X POST $B/auth/redefinir-senha -H 'Content-Type: application/json' -d "{\"token\":\"$(printf 'a%.0s' {1..64})\",\"novaSenha\":\"novaSenha123\"}")"
TOK=$(req -X POST $B/auth/esqueci-senha -d "{\"email\":\"maria$SUF@x.com\"}" | field 'r.tokenDev||""')
if [ -n "$TOK" ]; then
  check "senha nova curta -> 400" 400 "$(code -X POST $B/auth/redefinir-senha -H 'Content-Type: application/json' -d "{\"token\":\"$TOK\",\"novaSenha\":\"123\"}")"
  check "redefinir com token válido -> 200" 200 "$(code -X POST $B/auth/redefinir-senha -H 'Content-Type: application/json' -d "{\"token\":\"$TOK\",\"novaSenha\":\"novaSenha123\"}")"
  check "login com a nova senha -> 200" 200 "$(code -X POST $B/auth/login -H 'Content-Type: application/json' -d "{\"email\":\"maria$SUF@x.com\",\"senha\":\"novaSenha123\"}")"
  check "senha antiga não funciona -> 401" 401 "$(code -X POST $B/auth/login -H 'Content-Type: application/json' -d "{\"email\":\"maria$SUF@x.com\",\"senha\":\"senha1234\"}")"
  check "token não pode ser reutilizado -> 400" 400 "$(code -X POST $B/auth/redefinir-senha -H 'Content-Type: application/json' -d "{\"token\":\"$TOK\",\"novaSenha\":\"outraSenha123\"}")"
else
  echo "  (pulado) suba a API com RECUPERACAO_RETORNAR_TOKEN=true para testar a redefinição"
fi

if [ -n "${MODERADOR_EMAIL:-}" ]; then
  echo "Moderação (com moderador seedado)"
  TM=$(req -X POST $B/auth/login -d "{\"email\":\"$MODERADOR_EMAIL\",\"senha\":\"${MODERADOR_SENHA:-}\"}" | field 'r.token')
  check "moderador lista denúncias pendentes" true "$(curl -s $B/moderacao/denuncias -H "Authorization: Bearer $TM" | field 'r.length>=1')"
  check "moderador remove roteiro denunciado" procedente "$(curl -s -X PATCH $B/moderacao/denuncias/$DEN -H "Authorization: Bearer $TM" -H 'Content-Type: application/json' -d '{"decisao":"remover"}' | field 'r.status')"
  check "roteiro removido some da busca -> 404" 404 "$(code $B/roteiros/$ID)"
fi

echo
[ "$FALHAS" -eq 0 ] && echo "Todos os testes passaram." || { echo "$FALHAS falha(s)."; exit 1; }
