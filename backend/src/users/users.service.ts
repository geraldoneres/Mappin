
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { User, UserDocument } from './user.schema';
import { AtualizarPerfilDto } from './users.dto';
import { Perfil } from '../common/auth';
import { Roteiro } from '../roteiros/roteiro.schema';
import { Seguidor } from '../seguidores/seguidor.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly model: Model<User>,
    // RF-016: modelos usados apenas para leitura do perfil público
    @InjectModel(Roteiro.name)
    private readonly roteiroModel: Model<Roteiro>,
    @InjectModel(Seguidor.name)
    private readonly seguidorModel: Model<Seguidor>,
  ) {}

  async criar(dados: {
    nome: string;
    email: string;
    senhaHash: string;
    perfil: Perfil;
  }) {
    try {
      return await this.model.create(dados);
    } catch (e: any) {
      if (e?.code === 11000) {
        throw new ConflictException('E-mail já cadastrado.');
      }
      throw e;
    }
  }

  buscarPorEmail(email: string): Promise<UserDocument | null> {
    return this.model.findOne({ email: email.toLowerCase() }).exec();
  }

  async buscarPorId(id: string): Promise<UserDocument> {
    const user = await this.model.findById(id).exec();

    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return user;
  }

  async atualizar(id: string, dto: AtualizarPerfilDto) {
    const set: Record<string, unknown> = {};

    if (dto.nome !== undefined) {
      set.nome = dto.nome;
    }

    // RF-015: atualiza a biografia somente quando enviada
    if (dto.bio !== undefined) {
      set.bio = dto.bio;
    }

    // RF-015: atualiza a foto somente quando enviada
    if (dto.fotoPerfilUrl !== undefined) {
      set.fotoPerfilUrl = dto.fotoPerfilUrl;
    }

    // Atualiza apenas as preferências recebidas
    if (dto.preferencias?.estilos !== undefined) {
      set['preferencias.estilos'] = dto.preferencias.estilos;
    }

    if (dto.preferencias?.orcamentoMedio !== undefined) {
      set['preferencias.orcamentoMedio'] =
        dto.preferencias.orcamentoMedio;
    }

    if (dto.preferencias?.destinosInteresse !== undefined) {
      set['preferencias.destinosInteresse'] =
        dto.preferencias.destinosInteresse;
    }

    // Evita executar uma atualização vazia
    if (Object.keys(set).length === 0) {
      return this.buscarPorId(id);
    }

    const user = await this.model
      .findByIdAndUpdate(
        id,
        { $set: set },
        { new: true, runValidators: true },
      )
      .exec();

    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return user;
  }

  // RF-013: atualiza os contadores de seguidores
  async ajustarSeguidores(
    seguidorId: string,
    seguidoId: string,
    delta: 1 | -1,
  ) {
    await Promise.all([
      this.model.updateOne(
        { _id: seguidoId },
        { $inc: { totalSeguidores: delta } },
      ),
      this.model.updateOne(
        { _id: seguidorId },
        { $inc: { totalSeguindo: delta } },
      ),
    ]);
  }

  // RF-013: dados públicos sem e-mail
  listarPublicosPorIds(ids: string[]) {
    return this.model
      .find({ _id: { $in: ids } })
      .select('nome perfil totalSeguidores')
      .exec();
  }

  // RF-016: perfil público de qualquer usuário (sem e-mail, senha ou preferências)
  async obterPerfilPublico(id: string, visitanteId?: string) {
    if (!isValidObjectId(id)) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const user = await this.model
      .findById(id)
      .select('nome perfil bio fotoPerfilUrl totalSeguidores')
      .lean()
      .exec();

    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const ehDono = visitanteId === id;

    const [roteirosPublicados, segue] = await Promise.all([
      this.roteiroModel.countDocuments({ autorId: id, status: 'publicado' }),
      visitanteId && !ehDono
        ? this.seguidorModel.exists({ seguidorId: visitanteId, seguidoId: id })
        : null,
    ]);

    return {
      id: String(user._id),
      nome: user.nome,
      perfil: user.perfil,
      bio: user.bio ?? '',
      fotoPerfilUrl: user.fotoPerfilUrl ?? '',
      totalSeguidores: user.totalSeguidores ?? 0,
      totalRoteirosPublicados: roteirosPublicados,
      ehDono,
      seguindo: !!segue,
    };
  }

  // RF-016: roteiros publicados do usuário, paginados (rascunhos/removidos nunca aparecem).
  // Mesmo formato da busca e do feed: { total, page, limit, resultados }.
  async listarRoteirosPublicadosDoUsuario(id: string, page: number, limit: number) {
    if (!isValidObjectId(id)) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const existe = await this.model.exists({ _id: id });
    if (!existe) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const filtro = { autorId: id, status: 'publicado' };

    const [resultados, total] = await Promise.all([
      this.roteiroModel
        .find(filtro)
        .select(
          'titulo destino duracao orcamento estilo autorId autorNome avaliacaoMedia totalAvaliacoes totalFavoritos createdAt',
        )
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.roteiroModel.countDocuments(filtro),
    ]);

    return { total, page, limit, resultados };
  }

  // RF-014: atualiza o hash da senha
  async atualizarSenha(id: string, senhaHash: string) {
    const resultado = await this.model.updateOne(
      { _id: id },
      { $set: { senhaHash } },
    );

    if (resultado.matchedCount === 0) {
      throw new NotFoundException('Usuário não encontrado.');
    }
  }
}
