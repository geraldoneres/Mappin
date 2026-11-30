import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Seguidor } from './seguidor.schema';
import { UsersService } from '../users/users.service';
import { NotificacoesService } from '../notificacoes/notificacoes.service';
import { UsuarioAutenticado } from '../common/auth';

@Injectable()
export class SeguidoresService {
  constructor(
    @InjectModel(Seguidor.name) private readonly model: Model<Seguidor>,
    private readonly users: UsersService,
    private readonly notificacoes: NotificacoesService,
  ) {}

  /** Segue um criador. Idempotente: seguir de novo não duplica nem notifica outra vez. */
  async seguir(seguidoId: string, usuario: UsuarioAutenticado) {
    if (seguidoId === usuario.id) {
      throw new BadRequestException('Você não pode seguir a si mesmo.');
    }
    const seguido = await this.users.buscarPorId(seguidoId); // 404 se não existir
    if (seguido.perfil !== 'criador') {
      throw new BadRequestException('Só é possível seguir usuários com perfil de criador.');
    }

    // upsert sobre o índice único: duas requisições simultâneas geram uma única relação
    const r = await this.model.updateOne(
      { seguidorId: usuario.id, seguidoId },
      { $setOnInsert: { seguidorId: usuario.id, seguidoId } },
      { upsert: true },
    );

    if (r.upsertedCount > 0) {
      await this.users.ajustarSeguidores(usuario.id, seguidoId, 1);
      await this.notificacoes.notificar({
        usuarioId: seguidoId,
        tipo: 'novo_seguidor',
        titulo: 'Você tem um novo seguidor!',
        corpo: `${usuario.nome} começou a seguir você.`,
      });
    }
  }

  /** Deixa de seguir. Só decrementa os contadores se a relação existia. */
  async deixarDeSeguir(seguidoId: string, usuario: UsuarioAutenticado) {
    const r = await this.model.deleteOne({ seguidorId: usuario.id, seguidoId });
    if (r.deletedCount > 0) {
      await this.users.ajustarSeguidores(usuario.id, seguidoId, -1);
    }
  }

  /** Criadores que o usuário segue (dados públicos, sem e-mail). */
  async listarSeguindo(usuarioId: string) {
    const ids = await this.idsSeguidos(usuarioId);
    const usuarios = await this.users.listarPublicosPorIds(ids);
    return usuarios.map((u) => ({
      id: u.id,
      nome: u.nome,
      perfil: u.perfil,
      totalSeguidores: u.totalSeguidores ?? 0,
    }));
  }

  /** Ids dos criadores seguidos pelo usuário (usado pelo feed). */
  async idsSeguidos(usuarioId: string): Promise<string[]> {
    const relacoes = await this.model.find({ seguidorId: usuarioId }).select('seguidoId').exec();
    return relacoes.map((r) => r.seguidoId.toString());
  }

  /** Ids dos seguidores de um criador (usado para notificar novos roteiros). */
  async idsSeguidores(seguidoId: string): Promise<string[]> {
    const relacoes = await this.model.find({ seguidoId }).select('seguidorId').exec();
    return relacoes.map((r) => r.seguidorId.toString());
  }
}
