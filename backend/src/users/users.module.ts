import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './user.schema';
import { Roteiro, RoteiroSchema } from '../roteiros/roteiro.schema';
import { Seguidor, SeguidorSchema } from '../seguidores/seguidor.schema';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Roteiro.name, schema: RoteiroSchema },
      { name: Seguidor.name, schema: SeguidorSchema },
    ]),
  ],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}