import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

@Schema({ timestamps: true, collection: "avaliacoes" })
export class Avaliacao {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Roteiro', required: true }) roteiroId: Types.ObjectId;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) usuarioId: Types.ObjectId;
  @Prop({ required: true }) usuarioNome: string;
  @Prop({ required: true, min: 1, max: 5 }) nota: number;
  @Prop({ trim: true, maxlength: 1000 }) comentario?: string;
}

export type AvaliacaoDocument = HydratedDocument<Avaliacao>;
export const AvaliacaoSchema = SchemaFactory.createForClass(Avaliacao);
AvaliacaoSchema.index({ roteiroId: 1, usuarioId: 1 }, { unique: true });
AvaliacaoSchema.index({ roteiroId: 1, createdAt: -1 });
