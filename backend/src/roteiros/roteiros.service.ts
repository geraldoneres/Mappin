import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import { Roteiro, RoteiroDocument } from './roteiro.schema';
import {
  AtualizarRoteiroDto,
  BuscarRoteirosDto,
  CriarRoteiroDto,
  PaginacaoDto,
} from './dto/roteiro.dto';
import { UsuarioAutenticado } from '../common/auth';
import { SeguidoresService } from '../seguidores/seguidores.service';
import { NotificacoesService } from '../notificacoes/notificacoes.service';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

@Injectable()
export class RoteirosService {
  constructor(
    @InjectModel(Roteiro.name) private readonly model: Model<Roteiro>,
    private readonly seguidores: SeguidoresService,
    private readonly notificacoes: NotificacoesService,
  ) {}

  async criar(dto: CriarRoteiroDto, autor: UsuarioAutenticado) {
    const roteiro = await this.model.create({ ...dto, autorId: autor.id, autorNome: autor.nome });

    // RF-013: avisa quem segue o criador que há um roteiro novo
    const seguidores = await this.seguidores.idsSeguidores(autor.id);
    await this.notificacoes.notificarVarios(seguidores, {
      tipo: 'novo_roteiro',
      titulo: 'Novo roteiro de quem você segue!',
      corpo: `${autor.nome} publicou "${roteiro.titulo}".`,
      roteiroId: roteiro.id,
    });
    return roteiro;
  }

  async buscar(filtros: BuscarRoteirosDto) {
    const { destino, q, estilo, duracao, orcamentoMax, ordenar = 'recentes' } = filtros;
    const page = filtros.page ?? 1;
    const limit = filtros.limit ?? 10;

    const query: FilterQuery<Roteiro> = { status: 'publicado' };
    if (destino) query.destino = { $regex: escapeRegex(destino), $options: 'i' };
    if (estilo) query.estilo = estilo.toLowerCase();
    if (duracao) query.duracao = duracao;
    if (orcamentoMax !== undefined) query.orcamento = { $lte: orcamentoMax };
    if (q) query.$text = { $search: q };

    const sort: Record<string, 1 | -1> =
      ordenar === 'avaliacao' ? { avaliacaoMedia: -1, createdAt: -1 } : { createdAt: -1 };

    return this.paginar(query, sort, page, limit);
  }

  /** RF-013: roteiros publicados pelos criadores que o usuário segue, mais recentes primeiro. */
  async feed(usuarioId: string, filtros: PaginacaoDto) {
    const page = filtros.page ?? 1;
    const limit = filtros.limit ?? 10;
    const autores = await this.seguidores.idsSeguidos(usuarioId);
    if (autores.length === 0) return { total: 0, page, limit, resultados: [] };

    // usa o índice { autorId: 1, createdAt: -1 } já existente
    const query: FilterQuery<Roteiro> = { status: 'publicado', autorId: { $in: autores } };
    return this.paginar(query, { createdAt: -1 }, page, limit);
  }

  private async paginar(
    query: FilterQuery<Roteiro>,
    sort: Record<string, 1 | -1>,
    page: number,
    limit: number,
  ) {
    const [total, itens] = await Promise.all([
      this.model.countDocuments(query),
      this.model
        .find(query)
        .select('-etapas')
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
    ]);
    return { total, page, limit, resultados: itens };
  }

  listarDoAutor(autorId: string) {
    return this.model
      .find({ autorId, status: 'publicado' })
      .select('-etapas')
      .sort({ createdAt: -1 })
      .exec();
  }

  async obterPublicado(id: string): Promise<RoteiroDocument> {
    const roteiro = await this.model.findOne({ _id: id, status: 'publicado' }).exec();
    if (!roteiro) throw new NotFoundException('Roteiro não encontrado.');
    return roteiro;
  }

  async atualizar(id: string, dto: AtualizarRoteiroDto, usuario: UsuarioAutenticado) {
    const roteiro = await this.obterPublicado(id);
    if (roteiro.autorId.toString() !== usuario.id) {
      throw new ForbiddenException('Apenas o autor pode editar este roteiro.');
    }
    roteiro.set(dto);
    return roteiro.save();
  }

  async remover(id: string, usuario: UsuarioAutenticado) {
    const roteiro = await this.obterPublicado(id);
    if (roteiro.autorId.toString() !== usuario.id && usuario.perfil !== 'moderador') {
      throw new ForbiddenException('Sem permissão para remover este roteiro.');
    }
    roteiro.status = 'removido';
    await roteiro.save();
  }

  async duplicar(id: string, usuario: UsuarioAutenticado) {
    const original = await this.obterPublicado(id);
    const { titulo, destino, duracao, orcamento, estilo, etapas } = original.toObject();
    return this.model.create({
      titulo: `${titulo} (cópia)`,
      destino,
      duracao,
      orcamento,
      estilo,
      etapas,
      autorId: usuario.id,
      autorNome: usuario.nome,
      duplicadoDe: original._id,
    });
  }

  async definirAvaliacao(id: string, media: number, total: number) {
    await this.model.updateOne({ _id: id }, { avaliacaoMedia: media, totalAvaliacoes: total });
  }

  async ajustarFavoritos(id: string, delta: 1 | -1) {
    await this.model.updateOne({ _id: id }, { $inc: { totalFavoritos: delta } });
  }

  async marcarRemovido(id: string) {
    await this.model.updateOne({ _id: id }, { status: 'removido' });
  }

  listarPorIds(ids: string[]) {
    return this.model.find({ _id: { $in: ids }, status: 'publicado' }).select('-etapas').exec();
  }
}
