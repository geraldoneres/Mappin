import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { Denuncia } from './denuncia.schema';
import { RoteirosService } from '../roteiros/roteiros.service';
import { UsuarioAutenticado } from '../common/auth';

export class DenunciarDto {
  @ApiProperty({ enum: ['conteudo_falso', 'spam', 'inadequado', 'outro'], example: 'spam' }) @IsIn(['conteudo_falso', 'spam', 'inadequado', 'outro']) motivo: string;
  @ApiPropertyOptional({ example: 'Conteúdo repetido em vários roteiros' }) @IsOptional() @IsString() @MaxLength(500) descricao?: string;
}

export class DecidirDenunciaDto {
  @ApiProperty({ enum: ['remover', 'manter'], example: 'remover' }) @IsIn(['remover', 'manter']) decisao: 'remover' | 'manter';
}

@Injectable()
export class DenunciasService {
  constructor(
    @InjectModel(Denuncia.name) private readonly model: Model<Denuncia>,
    private readonly roteiros: RoteirosService,
  ) {}

  async denunciar(roteiroId: string, dto: DenunciarDto, usuario: UsuarioAutenticado) {
    await this.roteiros.obterPublicado(roteiroId);
    try {
      return await this.model.create({ ...dto, roteiroId, denuncianteId: usuario.id });
    } catch (e: any) {
      if (e?.code === 11000) throw new ConflictException('Você já denunciou este roteiro.');
      throw e;
    }
  }

  listar(status: string = 'pendente') {
    return this.model.find({ status }).sort({ createdAt: 1 }).limit(100).exec();
  }

  async decidir(id: string, dto: DecidirDenunciaDto, moderador: UsuarioAutenticado) {
    const denuncia = await this.model.findById(id).exec();
    if (!denuncia) throw new NotFoundException('Denúncia não encontrada.');
    if (denuncia.status !== 'pendente') throw new ConflictException('Denúncia já analisada.');

    denuncia.status = dto.decisao === 'remover' ? 'procedente' : 'improcedente';
    denuncia.moderadorId = moderador.id as any;
    denuncia.decididaEm = new Date();
    await denuncia.save();

    if (dto.decisao === 'remover') {
      await this.roteiros.marcarRemovido(denuncia.roteiroId.toString());
    }
    return denuncia;
  }
}
