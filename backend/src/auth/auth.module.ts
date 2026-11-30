import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { RecuperacaoSenhaService } from './recuperacao-senha.service';
import { EmailService } from './email.service';
import { TokenRecuperacao, TokenRecuperacaoSchema } from './token-recuperacao.schema';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    MongooseModule.forFeature([{ name: TokenRecuperacao.name, schema: TokenRecuperacaoSchema }]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: config.get<string>('JWT_EXPIRES_IN', '1h') as any, algorithm: 'HS256' },
      }),
    }),
  ],
  providers: [AuthService, JwtStrategy, RecuperacaoSenhaService, EmailService],
  controllers: [AuthController],
})
export class AuthModule {}
