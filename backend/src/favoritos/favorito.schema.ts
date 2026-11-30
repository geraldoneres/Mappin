import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Favorito {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) usuarioId: Types.ObjectId;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Roteiro', required: true }) roteiroId: Types.ObjectId;
}

export type FavoritoDocument = HydratedDocument<Favorito>;
export const FavoritoSchema = SchemaFactory.createForClass(Favorito);
FavoritoSchema.index({ usuarioId: 1, roteiroId: 1 }, { unique: true });
