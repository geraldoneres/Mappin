import * as bcrypt from 'bcryptjs';
import { connect, connection, model, Schema, Types } from 'mongoose';

// Insere (ou atualiza) roteiros completos com avaliações e favoritos, sem apagar nada.
// Uso: npm run seed:roteiro   (idempotente)
const livre = () => new Schema({}, { strict: false, timestamps: true });
const SENHA = '12345678';

const USUARIOS = [
  { nome: 'Ana Souza', email: 'ana@mappin.com', perfil: 'criador', bio: 'Mochileira e apaixonada por cidades históricas.' },
  { nome: 'Bruno Lima', email: 'bruno@mappin.com', perfil: 'criador', bio: 'Foodie viajante: roteiros guiados pelo estômago.' },
  { nome: 'Carla Mendes', email: 'carla@mappin.com', perfil: 'criador', bio: 'Natureza, trilhas e aventura.' },
  { nome: 'Diego Rocha', email: 'diego@mappin.com', perfil: 'planejador', bio: '' },
  { nome: 'Elisa Prado', email: 'elisa@mappin.com', perfil: 'planejador', bio: '' },
];

type Dia = { atividades: string[]; dicas: string[]; pontos: { nome: string; lat: number; lng: number }[] };
interface R {
  autor: number; titulo: string; destino: string; duracao: number; orcamento: number; estilo: string; dias: Dia[];
  // [índice do usuário, nota, comentário]
  avaliacoes: [number, number, string][];
  favoritos: number[];
}

const ROTEIROS: R[] = [
  {
    autor: 0, titulo: 'Rio de Janeiro clássico em 4 dias', destino: 'Rio de Janeiro, Brasil', duracao: 4, orcamento: 3200, estilo: 'cultural',
    dias: [
      { atividades: ['Check-in em Santa Teresa', 'Escadaria Selarón', 'Jantar nos Arcos da Lapa'], dicas: ['Use app de transporte à noite na Lapa.'],
        pontos: [{ nome: 'Escadaria Selarón', lat: -22.9154, lng: -43.179 }, { nome: 'Arcos da Lapa', lat: -22.9133, lng: -43.1797 }] },
      { atividades: ['Cristo Redentor', 'Jardim Botânico', 'Pôr do sol no Arpoador'], dicas: ['Compre o ingresso do Cristo online e vá cedo.'],
        pontos: [{ nome: 'Cristo Redentor', lat: -22.9519, lng: -43.2105 }, { nome: 'Jardim Botânico', lat: -22.9675, lng: -43.2243 }, { nome: 'Pedra do Arpoador', lat: -22.9895, lng: -43.1927 }] },
      { atividades: ['Pão de Açúcar', 'Praia Vermelha', 'Almoço na Urca'], dicas: ['Suba no fim da tarde para ver o pôr do sol.'],
        pontos: [{ nome: 'Pão de Açúcar', lat: -22.9486, lng: -43.1566 }] },
      { atividades: ['Centro histórico', 'Museu do Amanhã', 'Confeitaria Colombo'], dicas: ['Museus do centro costumam fechar às segundas.'],
        pontos: [{ nome: 'Museu do Amanhã', lat: -22.8944, lng: -43.1795 }, { nome: 'Confeitaria Colombo', lat: -22.9049, lng: -43.1768 }] },
    ],
    avaliacoes: [[3, 5, 'Roteiro muito bem organizado, segui à risca!'], [4, 4, 'Ótimas dicas, só achei o orçamento apertado.'], [1, 5, 'Adorei! Voltaria a fazer.']],
    favoritos: [3, 4, 1],
  },
  {
    autor: 1, titulo: 'São Paulo gastronômica em 3 dias', destino: 'São Paulo, Brasil', duracao: 3, orcamento: 2400, estilo: 'gastronômico',
    dias: [
      { atividades: ['Mercado Municipal e mortadela', 'Pastel na Feira da Liberdade', 'Jantar no Bixiga'], dicas: ['Vá ao Mercadão antes das 11h.'],
        pontos: [{ nome: 'Mercado Municipal', lat: -23.5412, lng: -46.6295 }, { nome: 'Liberdade', lat: -23.5587, lng: -46.6347 }] },
      { atividades: ['Café na Vila Madalena', 'Beco do Batman', 'Pizza na Bela Vista'], dicas: ['Reserve a pizzaria com antecedência.'],
        pontos: [{ nome: 'Beco do Batman', lat: -23.5565, lng: -46.6886 }] },
      { atividades: ['Feira da Benedito Calixto', 'Almoço em Pinheiros', 'Bares da Augusta'], dicas: ['A feira só funciona aos sábados.'],
        pontos: [{ nome: 'Praça Benedito Calixto', lat: -23.5666, lng: -46.6826 }] },
    ],
    avaliacoes: [[0, 5, 'Perfeito para quem vai pela primeira vez.'], [3, 4, 'Bom, mas alguns dias ficaram corridos.']],
    favoritos: [0, 3],
  },
  {
    autor: 2, titulo: 'Jalapão: dunas e fervedouros', destino: 'Jalapão, Brasil', duracao: 5, orcamento: 5200, estilo: 'aventura',
    dias: [
      { atividades: ['Chegada a Palmas', 'Traslado a Mateiros'], dicas: ['Contrate guia local: estradas de areia.'], pontos: [{ nome: 'Palmas', lat: -10.1844, lng: -48.3336 }] },
      { atividades: ['Dunas do Jalapão', 'Pôr do sol nas dunas'], dicas: ['Leve protetor solar e água extra.'], pontos: [{ nome: 'Dunas do Jalapão', lat: -10.5, lng: -46.6 }] },
      { atividades: ['Fervedouro', 'Cachoeira da Velha'], dicas: ['Fervedouros têm limite de pessoas por dia.'], pontos: [{ nome: 'Cachoeira da Velha', lat: -10.6, lng: -46.8 }] },
      { atividades: ['Cachoeira do Formiga', 'Rio Novo'], dicas: ['Use calçado fechado para água.'], pontos: [] },
      { atividades: ['Retorno a Palmas'], dicas: ['Reserve o voo de volta à tarde.'], pontos: [] },
    ],
    avaliacoes: [[4, 5, 'Superou as expectativas!'], [0, 4, 'Faltaram detalhes de transporte.']],
    favoritos: [4, 0, 3],
  },
  {
    autor: 0, titulo: 'Salvador e Recôncavo em 4 dias', destino: 'Salvador, Brasil', duracao: 4, orcamento: 2900, estilo: 'cultural',
    dias: [
      { atividades: ['Pelourinho', 'Igreja de São Francisco'], dicas: ['Evite andar com objetos de valor à mostra.'], pontos: [{ nome: 'Pelourinho', lat: -12.9714, lng: -38.5108 }] },
      { atividades: ['Elevador Lacerda', 'Mercado Modelo', 'Acarajé'], dicas: ['Barganhe no Mercado Modelo.'], pontos: [{ nome: 'Elevador Lacerda', lat: -12.9733, lng: -38.5133 }] },
      { atividades: ['Farol da Barra', 'Pôr do sol'], dicas: ['Chegue 1h antes do pôr do sol.'], pontos: [{ nome: 'Farol da Barra', lat: -13.01, lng: -38.5326 }] },
      { atividades: ['Cachoeira e São Félix'], dicas: ['Vá de ferry-boat pela manhã.'], pontos: [] },
    ],
    avaliacoes: [[3, 4, 'Ótimo roteiro cultural.']],
    favoritos: [3],
  },
];

async function main() {
  await connect(process.env.MONGODB_URI ?? 'mongodb://localhost:27017/mappin');
  const User = model('User', livre(), 'users');
  const Roteiro = model('Roteiro', livre(), 'roteiros');
  const Avaliacao = model('Avaliacao', livre(), 'avaliacoes');
  const Favorito = model('Favorito', livre(), 'favoritos');

  const hash = await bcrypt.hash(SENHA, 10);
  const ids: Types.ObjectId[] = [];
  for (const u of USUARIOS) {
    const doc = await User.findOneAndUpdate(
      { email: u.email },
      { $set: u, $setOnInsert: { senhaHash: hash, preferencias: { estilos: [], destinosInteresse: [] } } },
      { upsert: true, new: true },
    );
    ids.push(doc._id as Types.ObjectId);
  }

  for (const r of ROTEIROS) {
    const etapas = r.dias.map((d, i) => ({ dia: i + 1, ...d, fotos: [] }));
    const doc = await Roteiro.findOneAndUpdate(
      { titulo: r.titulo, autorId: ids[r.autor] },
      {
        $set: {
          titulo: r.titulo, destino: r.destino, duracao: r.duracao, orcamento: r.orcamento, estilo: r.estilo, etapas,
          autorId: ids[r.autor], autorNome: USUARIOS[r.autor].nome, status: 'publicado', duplicadoDe: null,
        },
      },
      { upsert: true, new: true },
    );

    for (const [k, nota, comentario] of r.avaliacoes) {
      await Avaliacao.updateOne(
        { roteiroId: doc._id, usuarioId: ids[k] },
        { $set: { usuarioNome: USUARIOS[k].nome, nota, comentario } },
        { upsert: true },
      );
    }
    for (const k of r.favoritos) {
      await Favorito.updateOne({ usuarioId: ids[k], roteiroId: doc._id }, { $setOnInsert: {} }, { upsert: true });
    }

    // recalcula agregados a partir do que está no banco
    const avs = await Avaliacao.find({ roteiroId: doc._id }).lean();
    const soma = avs.reduce((s, a: any) => s + a.nota, 0);
    await Roteiro.updateOne({ _id: doc._id }, {
      avaliacaoMedia: avs.length ? Math.round((soma / avs.length) * 10) / 10 : 0,
      totalAvaliacoes: avs.length,
      totalFavoritos: await Favorito.countDocuments({ roteiroId: doc._id }),
    });
    console.log(`✔ ${r.titulo} (${doc._id})`);
  }
  console.log(`Concluído: ${USUARIOS.length} usuários (senha ${SENHA}), ${ROTEIROS.length} roteiros.`);
  await connection.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
