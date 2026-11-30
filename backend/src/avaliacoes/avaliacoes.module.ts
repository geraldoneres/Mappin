import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Avaliacao, AvaliacaoSchema } from './avaliacao.schema';
import { AvaliacoesService } from './avaliacoes.service';
import { AvaliacoesController } from './avaliacoes.controller';
import { RoteirosModule } from '../roteiros/roteiros.module';
import { NotificacoesModule } from '../notificacoes/notificacoes.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Avaliacao.name, schema: AvaliacaoSchema }]),
    RoteirosModule,
    NotificacoesModule,
  ],
  providers: [AvaliacoesService],
  controllers: [AvaliacoesController],
})
export class AvaliacoesModule {}
