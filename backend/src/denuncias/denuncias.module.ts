import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Denuncia, DenunciaSchema } from './denuncia.schema';
import { DenunciasService } from './denuncias.service';
import { DenunciasController } from './denuncias.controller';
import { RoteirosModule } from '../roteiros/roteiros.module';

@Module({
  imports: [MongooseModule.forFeature([{ name: Denuncia.name, schema: DenunciaSchema }]), RoteirosModule],
  providers: [DenunciasService],
  controllers: [DenunciasController],
})
export class DenunciasModule {}
