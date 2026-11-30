import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Favorito, FavoritoSchema } from './favorito.schema';
import { FavoritosService } from './favoritos.service';
import { FavoritosController } from './favoritos.controller';
import { RoteirosModule } from '../roteiros/roteiros.module';
import { NotificacoesModule } from '../notificacoes/notificacoes.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Favorito.name, schema: FavoritoSchema }]),
    RoteirosModule,
    NotificacoesModule,
  ],
  providers: [FavoritosService],
  controllers: [FavoritosController],
})
export class FavoritosModule {}
