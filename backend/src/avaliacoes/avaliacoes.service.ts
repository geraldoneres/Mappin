import { ForbiddenException, Injectable } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Avaliacao } from './avaliacao.schema';
import { RoteirosService } from '../roteiros/roteiros.service';
import { NotificacoesService } from '../notificacoes/notificacoes.service';
import { UsuarioAutenticado } from '../common/auth';

export class AvaliarDto {
  @ApiProperty({ example: 5, minimum: 1, maximum: 5 }) @IsInt() @Min(1) @Max(5) nota: number;
  @ApiPropertyOptional({ example: 'Adorei as dicas de restaurantes!' }) @IsOptional() @IsString() @MaxLength(1000) comentario?: string;
}

@Injectable()
export class AvaliacoesService {
  constructor(
    @InjectModel(Avaliacao.name) private readonly model: Model<Avaliacao>,
    private readonly roteiros: RoteirosService,
    private readonly notificacoes: NotificacoesService,
  ) {}

  async avaliar(roteiroId: string, dto: AvaliarDto, usuario: UsuarioAutenticado) {
    const roteiro = await this.roteiros.obterPublicado(roteiroId);
    if (roteiro.autorId.toString() === usuario.id) {
      throw new ForbiddenException('Você não pode avaliar o seu próprio roteiro.');
    }

    const avaliacao = await this.model
      .findOneAndUpdate(
        { roteiroId, usuarioId: usuario.id },
        { $set: { nota: dto.nota, comentario: dto.comentario, usuarioNome: usuario.nome } },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )
      .exec();

    await this.recalcular(roteiroId);
    await this.notificacoes.notificar({
      usuarioId: roteiro.autorId.toString(),
      tipo: 'comentario',
      titulo: 'Nova avaliação no seu roteiro!',
      corpo: `${usuario.nome} avaliou "${roteiro.titulo}" com ${dto.nota} estrela(s)${
        dto.comentario ? `: "${dto.comentario}"` : '.'
      }`,
      roteiroId,
    });
    return avaliacao;
  }

  async listar(roteiroId: string) {
    await this.roteiros.obterPublicado(roteiroId);
    return this.model.find({ roteiroId }).sort({ createdAt: -1 }).exec();
  }

  private async recalcular(roteiroId: string) {
    const [agg] = await this.model.aggregate<{ media: number; total: number }>([
      { $match: { roteiroId: new Types.ObjectId(roteiroId) } },
      { $group: { _id: null, media: { $avg: '$nota' }, total: { $sum: 1 } } },
    ]);
    await this.roteiros.definirAvaliacao(
      roteiroId,
      agg ? Math.round(agg.media * 10) / 10 : 0,
      agg?.total ?? 0,
    );
  }
}
