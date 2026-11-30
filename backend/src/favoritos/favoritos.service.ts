import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Favorito } from './favorito.schema';
import { RoteirosService } from '../roteiros/roteiros.service';
import { NotificacoesService } from '../notificacoes/notificacoes.service';
import { UsuarioAutenticado } from '../common/auth';

@Injectable()
export class FavoritosService {
  constructor(
    @InjectModel(Favorito.name) private readonly model: Model<Favorito>,
    private readonly roteiros: RoteirosService,
    private readonly notificacoes: NotificacoesService,
  ) {}

  async favoritar(roteiroId: string, usuario: UsuarioAutenticado) {
    const roteiro = await this.roteiros.obterPublicado(roteiroId);
    const r = await this.model.updateOne(
      { usuarioId: usuario.id, roteiroId },
      { $setOnInsert: { usuarioId: usuario.id, roteiroId } },
      { upsert: true },
    );
    if (r.upsertedCount > 0) {
      await this.roteiros.ajustarFavoritos(roteiroId, 1);
      if (roteiro.autorId.toString() !== usuario.id) {
        await this.notificacoes.notificar({
          usuarioId: roteiro.autorId.toString(),
          tipo: 'curtida',
          titulo: 'Seu roteiro foi favoritado!',
          corpo: `${usuario.nome} favoritou "${roteiro.titulo}".`,
          roteiroId,
        });
      }
    }
  }

  async desfavoritar(roteiroId: string, usuario: UsuarioAutenticado) {
    const r = await this.model.deleteOne({ usuarioId: usuario.id, roteiroId });
    if (r.deletedCount > 0) await this.roteiros.ajustarFavoritos(roteiroId, -1);
  }

  async listar(usuarioId: string) {
    const favoritos = await this.model.find({ usuarioId }).sort({ createdAt: -1 }).exec();
    return this.roteiros.listarPorIds(favoritos.map((f) => f.roteiroId.toString()));
  }
}
