import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RoteirosModule } from './roteiros/roteiros.module';
import { AvaliacoesModule } from './avaliacoes/avaliacoes.module';
import { FavoritosModule } from './favoritos/favoritos.module';
import { DenunciasModule } from './denuncias/denuncias.module';
import { MediaModule } from './media/media.module';
import { NotificacoesModule } from './notificacoes/notificacoes.module';
import { SeguidoresModule } from './seguidores/seguidores.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('MONGODB_URI', 'mongodb://localhost:27017/mappin'),
        maxPoolSize: 20,
      }),
    }),
    AuthModule,
    UsersModule,
    RoteirosModule,
    AvaliacoesModule,
    FavoritosModule,
    DenunciasModule,
    MediaModule,
    NotificacoesModule,
    SeguidoresModule,
  ],
})
export class AppModule {}
