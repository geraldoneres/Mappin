import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Roteiro, RoteiroSchema } from './roteiro.schema';
import { RoteirosService } from './roteiros.service';
import { RoteirosController } from './roteiros.controller';
import { SeguidoresModule } from '../seguidores/seguidores.module';
import { NotificacoesModule } from '../notificacoes/notificacoes.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Roteiro.name, schema: RoteiroSchema }]),
    SeguidoresModule,
    NotificacoesModule,
  ],
  providers: [RoteirosService],
  controllers: [RoteirosController],
  exports: [RoteirosService],
})
export class RoteirosModule {}
