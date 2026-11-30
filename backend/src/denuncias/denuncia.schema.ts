import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Denuncia {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Roteiro', required: true }) roteiroId: Types.ObjectId;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) denuncianteId: Types.ObjectId;
  @Prop({ required: true, enum: ['conteudo_falso', 'spam', 'inadequado', 'outro'] }) motivo: string;
  @Prop({ trim: true, maxlength: 500 }) descricao?: string;
  @Prop({ enum: ['pendente', 'procedente', 'improcedente'], default: 'pendente' }) status: string;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User' }) moderadorId?: Types.ObjectId;
  @Prop() decididaEm?: Date;
}

export type DenunciaDocument = HydratedDocument<Denuncia>;
export const DenunciaSchema = SchemaFactory.createForClass(Denuncia);
DenunciaSchema.index({ roteiroId: 1, denuncianteId: 1 }, { unique: true });
DenunciaSchema.index({ status: 1, createdAt: 1 });
