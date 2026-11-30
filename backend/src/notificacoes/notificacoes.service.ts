import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notificacao, TipoNotificacao } from './notificacao.schema';

interface DadosNotificacao {
  usuarioId: string;
  tipo: TipoNotificacao;
  titulo: string;
  corpo: string;
  roteiroId?: string;
}

@Injectable()
export class NotificacoesService {
  constructor(@InjectModel(Notificacao.name) private readonly model: Model<Notificacao>) {}

  async notificar(dados: DadosNotificacao) {
    await this.model.create(dados);
  }

  // RF-013: envia a mesma notificação para vários usuários em uma única escrita (insertMany)
  async notificarVarios(usuarioIds: string[], dados: Omit<DadosNotificacao, 'usuarioId'>) {
    if (usuarioIds.length === 0) return;
    await this.model.insertMany(
      usuarioIds.map((usuarioId) => ({ ...dados, usuarioId })),
      { ordered: false },
    );
  }

  listar(usuarioId: string) {
    return this.model.find({ usuarioId }).sort({ createdAt: -1 }).limit(100).exec();
  }

  async marcarComoLida(id: string, usuarioId: string) {
    const n = await this.model
      .findOneAndUpdate({ _id: id, usuarioId }, { lida: true }, { new: true })
      .exec();
    if (!n) throw new NotFoundException('Notificação não encontrada.');
    return n;
  }
}
