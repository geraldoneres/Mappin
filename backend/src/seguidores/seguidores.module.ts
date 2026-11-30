import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Seguidor, SeguidorSchema } from './seguidor.schema';
import { SeguidoresService } from './seguidores.service';
import { SeguidoresController } from './seguidores.controller';
import { UsersModule } from '../users/users.module';
import { NotificacoesModule } from '../notificacoes/notificacoes.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Seguidor.name, schema: SeguidorSchema }]),
    UsersModule,
    NotificacoesModule,
  ],
  providers: [SeguidoresService],
  controllers: [SeguidoresController],
  exports: [SeguidoresService],
})
export class SeguidoresModule {}
