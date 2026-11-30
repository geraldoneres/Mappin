import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

/**
 * RF-013: relação "usuário segue criador" (N:N), em coleção própria.
 * Cada documento é uma aresta seguidor -> seguido.
 */
@Schema({ timestamps: true, collection: 'seguidores' })
export class Seguidor {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) seguidorId: Types.ObjectId;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) seguidoId: Types.ObjectId;
}

export type SeguidorDocument = HydratedDocument<Seguidor>;
export const SeguidorSchema = SchemaFactory.createForClass(Seguidor);

// Garante que seguir seja idempotente e serve a lista "quem eu sigo"
SeguidorSchema.index({ seguidorId: 1, seguidoId: 1 }, { unique: true });
// Serve a busca "quem segue este criador" (fan-out de notificações)
SeguidorSchema.index({ seguidoId: 1 });
