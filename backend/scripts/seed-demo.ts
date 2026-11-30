import * as bcrypt from 'bcryptjs';
import { connect, connection, model, Schema, Types } from 'mongoose';

const SENHA = '12345678';
const livre = () => new Schema({}, { strict: false, timestamps: true });

const USUARIOS = [
  { nome: 'Ana Souza', email: 'ana@mappin.com', perfil: 'criador', bio: 'Mochileira e apaixonada por cidades históricas.' },
  { nome: 'Bruno Lima', email: 'bruno@mappin.com', perfil: 'criador', bio: 'Foodie viajante: roteiros guiados pelo estômago.' },
  { nome: 'Carla Mendes', email: 'carla@mappin.com', perfil: 'criador', bio: 'Natureza, trilhas e aventura.' },
  { nome: 'Diego Rocha', email: 'diego@mappin.com', perfil: 'planejador', bio: '' },
  { nome: 'Elisa Prado', email: 'elisa@mappin.com', perfil: 'planejador', bio: '' },
];

// [autor, título, destino, dias, orçamento, estilo, atividades por dia]
const ROTEIROS: [number, string, string, number, number, string, string[][]][] = [
  [0, '7 dias inesquecíveis em Lisboa', 'Lisboa, Portugal', 7, 6500, 'cultural', [['Check-in no Bairro Alto', 'Jantar no Time Out Market'], ['Mosteiro dos Jerónimos', 'Pastéis de Belém'], ['Passeio de bonde 28', 'Castelo de São Jorge']]],
  [0, 'Roma em 4 dias', 'Roma, Itália', 4, 5200, 'cultural', [['Coliseu e Fórum Romano'], ['Vaticano e Capela Sistina'], ['Fontana di Trevi e Panteão']]],
  [0, 'Ouro Preto e Mariana', 'Ouro Preto, Brasil', 3, 1200, 'histórico', [['Igrejas barrocas'], ['Mina da Passagem'], ['Trem da Vale até Mariana']]],
  [0, 'Paris clássica', 'Paris, França', 5, 8000, 'romântico', [['Torre Eiffel ao entardecer'], ['Louvre'], ['Montmartre e Sacré-Cœur']]],
  [0, 'Kyoto dos templos', 'Kyoto, Japão', 6, 9500, 'cultural', [['Fushimi Inari'], ['Kinkaku-ji'], ['Arashiyama e floresta de bambu']]],
  [1, 'Rota gastronômica de Oaxaca', 'Oaxaca, México', 5, 4200, 'gastronômico', [['Mercado 20 de Noviembre'], ['Aula de mole'], ['Mezcalerías']]],
  [1, 'Tóquio para comilões', 'Tóquio, Japão', 6, 9000, 'gastronômico', [['Mercado de Tsukiji'], ['Ramen em Shinjuku'], ['Izakayas em Golden Gai']]],
  [1, 'Minas: queijos e cafés', 'Serro, Brasil', 3, 1500, 'gastronômico', [['Queijarias do Serro'], ['Fazenda de café'], ['Cachaçaria artesanal']]],
  [1, 'Barcelona de tapas', 'Barcelona, Espanha', 4, 5600, 'gastronômico', [['La Boqueria'], ['Tapas no Born'], ['Paella na Barceloneta']]],
  [1, 'Buenos Aires: carnes e vinhos', 'Buenos Aires, Argentina', 4, 3800, 'gastronômico', [['Parrilla em Palermo'], ['Tango e empanadas'], ['Feira de San Telmo']]],
  [2, 'Chapada Diamantina em 5 dias', 'Chapada Diamantina, Brasil', 5, 2800, 'aventura', [['Cachoeira da Fumaça'], ['Poço Azul e Poço Encantado'], ['Morro do Pai Inácio']]],
  [2, 'Patagônia: Torres del Paine', 'Torres del Paine, Chile', 7, 11000, 'aventura', [['Trilha W — dia 1'], ['Mirador Las Torres'], ['Glaciar Grey']]],
  [2, 'Fernando de Noronha', 'Fernando de Noronha, Brasil', 5, 7500, 'natureza', [['Baía do Sancho'], ['Mergulho com tartarugas'], ['Pôr do sol no Forte']]],
  [2, 'Lençóis Maranhenses', 'Barreirinhas, Brasil', 4, 3200, 'natureza', [['Lagoa Azul'], ['Passeio de buggy'], ['Rio Preguiças']]],
  [2, 'Machu Picchu econômico', 'Cusco, Peru', 6, 4800, 'aventura', [['Aclimatação em Cusco'], ['Vale Sagrado'], ['Machu Picchu ao amanhecer']]],
];

const COMENTARIOS = [
  'Roteiro muito bem organizado, segui à risca!', 'Ótimas dicas, só achei o orçamento um pouco apertado.',
  'Adorei! Voltaria a fazer.', 'Bom, mas alguns dias ficaram corridos.', 'Poderia ter mais opções de refeições.',
  'Perfeito para quem vai pela primeira vez.', 'Faltaram detalhes de transporte.', 'Superou as expectativas!',
];

async function main() {
  await connect(process.env.MONGODB_URI ?? 'mongodb://localhost:27017/mappin');
  const User = model('User', livre(), 'users');
  const Roteiro = model('Roteiro', livre(), 'roteiros');
  const Avaliacao = model('Avaliacao', livre(), 'avaliacoes');
  const Favorito = model('Favorito', livre(), 'favoritos');
  const Seguidor = model('Seguidor', livre(), 'seguidores');
  const Notificacao = model('Notificacao', livre(), 'notificacoes');

  const hash = await bcrypt.hash(SENHA, 10);
  const users: { _id: Types.ObjectId; nome: string }[] = [];
  for (const u of USUARIOS) {
    const doc = await User.findOneAndUpdate(
      { email: u.email },
      { $set: { ...u, senhaHash: hash, preferencias: { estilos: [], destinosInteresse: [] } } },
      { upsert: true, new: true },
    );
    users.push(doc as never);
  }
  const ids = users.map((u) => u._id);

  // limpa dados anteriores dos usuários de demonstração (idempotente)
  const antigos = await Roteiro.find({ autorId: { $in: ids } }).distinct('_id');
  await Promise.all([
    Roteiro.deleteMany({ _id: { $in: antigos } }),
    Avaliacao.deleteMany({ $or: [{ roteiroId: { $in: antigos } }, { usuarioId: { $in: ids } }] }),
    Favorito.deleteMany({ $or: [{ roteiroId: { $in: antigos } }, { usuarioId: { $in: ids } }] }),
    Seguidor.deleteMany({ $or: [{ seguidorId: { $in: ids } }, { seguidoId: { $in: ids } }] }),
    Notificacao.deleteMany({ usuarioId: { $in: ids } }),
  ]);

  let n = 0;
  const seg = (k: number) => { n = (n * 31 + k * 17 + 7) % 97; return n; }; // pseudo-aleatório determinístico
  const roteiros: { _id: Types.ObjectId; autor: number }[] = [];
  const notas: { para: number; tipo: string; titulo: string; corpo: string; roteiroId?: Types.ObjectId }[] = [];
  const agora = Date.now();

  for (const [i, [autor, titulo, destino, duracao, orcamento, estilo, dias]] of ROTEIROS.entries()) {
    const etapas = dias.map((atividades, d) => ({
      dia: d + 1, atividades, dicas: ['Chegue cedo para evitar filas.'], fotos: [], pontos: [],
    }));
    const criado = new Date(agora - (ROTEIROS.length - i) * 86400000 * 2);
    const r = await Roteiro.create({
      titulo, destino, duracao, orcamento, estilo, etapas,
      autorId: ids[autor], autorNome: USUARIOS[autor].nome, status: 'publicado',
      avaliacaoMedia: 0, totalAvaliacoes: 0, totalFavoritos: 0, duplicadoDe: null,
      createdAt: criado, updatedAt: criado,
    });
    roteiros.push({ _id: r._id as Types.ObjectId, autor });
  }

  // avaliações: cada roteiro recebe 0–4 notas de outros usuários, com notas variadas
  for (const [i, r] of roteiros.entries()) {
    const candidatos = users.map((_, k) => k).filter((k) => k !== r.autor);
    const quantos = i % 5 === 4 ? 0 : 1 + (seg(i) % candidatos.length);
    const escolhidos = candidatos.sort((a, b) => seg(a + i) - seg(b + i)).slice(0, quantos);
    const notas_: number[] = [];
    const lista: number[] = [];
    for (const k of escolhidos) {
      const nota = 1 + (seg(i * 3 + k) % 5);
      lista.push(nota);
      notas_.push(k);
      notas.push({
        para: r.autor, tipo: 'comentario', titulo: 'Nova avaliação no seu roteiro!', roteiroId: r._id,
        corpo: `${USUARIOS[k].nome} avaliou "${ROTEIROS[i][1]}" com ${nota} estrela(s).`,
      });
      await Avaliacao.create({
        roteiroId: r._id, usuarioId: ids[k], usuarioNome: USUARIOS[k].nome, nota,
        comentario: nota >= 3 ? COMENTARIOS[seg(k + i) % COMENTARIOS.length] : COMENTARIOS[3 + (seg(i) % 2)],
      });
    }
    const media = lista.length ? Math.round((lista.reduce((a, b) => a + b, 0) / lista.length) * 10) / 10 : 0;
    await Roteiro.updateOne({ _id: r._id }, { avaliacaoMedia: media, totalAvaliacoes: lista.length });
  }

  // favoritos
  for (const [i, r] of roteiros.entries()) {
    const quem = users.map((_, k) => k).filter((k) => k !== r.autor && seg(i + k) % 3 === 0);
    for (const k of quem) {
      await Favorito.create({ usuarioId: ids[k], roteiroId: r._id });
      notas.push({ para: r.autor, tipo: 'curtida', titulo: 'Seu roteiro foi favoritado!', roteiroId: r._id,
        corpo: `${USUARIOS[k].nome} favoritou "${ROTEIROS[i][1]}".` });
    }
    await Roteiro.updateOne({ _id: r._id }, { totalFavoritos: quem.length });
  }

  // seguidores: planejadores seguem criadores; criadores seguem uns aos outros
  const pares: [number, number][] = [[3, 0], [3, 1], [3, 2], [4, 0], [4, 2], [0, 1], [1, 2], [2, 0]];
  for (const [a, b] of pares) {
    await Seguidor.create({ seguidorId: ids[a], seguidoId: ids[b] });
    notas.push({ para: b, tipo: 'novo_seguidor', titulo: 'Você tem um novo seguidor!', corpo: `${USUARIOS[a].nome} começou a seguir você.` });
  }
  // novos roteiros avisam os seguidores do autor
  for (const [i, r] of roteiros.entries()) {
    for (const [a, b] of pares.filter(([, b]) => b === r.autor)) {
      notas.push({ para: a, tipo: 'novo_roteiro', titulo: 'Novo roteiro de quem você segue!', roteiroId: r._id,
        corpo: `${USUARIOS[b].nome} publicou "${ROTEIROS[i][1]}".` });
    }
  }
  // ~metade lida; as mais recentes (fim da lista) ficam não lidas
  for (const [j, nt] of notas.entries()) {
    const criado = new Date(agora - (notas.length - j) * 3600000);
    await Notificacao.create({
      usuarioId: ids[nt.para], tipo: nt.tipo, titulo: nt.titulo, corpo: nt.corpo, roteiroId: nt.roteiroId,
      lida: j < notas.length / 2, createdAt: criado, updatedAt: criado,
    });
  }
  for (const [k, id] of ids.entries()) {
    await User.updateOne({ _id: id }, {
      totalSeguindo: pares.filter(([a]) => a === k).length,
      totalSeguidores: pares.filter(([, b]) => b === k).length,
    });
  }

  console.log(`Carga concluída: ${users.length} usuários (senha ${SENHA}), ${roteiros.length} roteiros, ${notas.length} notificações.`);
  await connection.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
