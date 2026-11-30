
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Perfil } from '../common/auth';

@Schema({ _id: false })
export class Preferencias {
  @Prop({ type: [String], default: [] })
  estilos: string[];

  @Prop({ type: Number })
  orcamentoMedio?: number;

  @Prop({ type: [String], default: [] })
  destinosInteresse: string[];
}

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  nome: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true })
  senhaHash: string;

  @Prop({
    required: true,
    enum: ['criador', 'planejador', 'moderador'],
  })
  perfil: Perfil;

  @Prop({ type: Preferencias, default: () => ({}) })
  preferencias: Preferencias;

  // RF-013: contadores de seguidores
  @Prop({ default: 0 })
  totalSeguidores: number;

  @Prop({ default: 0 })
  totalSeguindo: number;

  // RF-015: biografia do usuário, limitada a 300 caracteres
  @Prop({ type: String, maxlength: 300, default: '' })
  bio: string;

  // RF-015: URL da foto de perfil
  @Prop({ type: String, default: '' })
  fotoPerfilUrl: string;
}

export type UserDocument = HydratedDocument<User>;

export const UserSchema = SchemaFactory.createForClass(User);
