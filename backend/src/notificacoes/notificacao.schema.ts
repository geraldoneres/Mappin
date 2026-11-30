import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

export const TIPOS_NOTIFICACAO = ['comentario', 'curtida', 'novo_roteiro', 'novo_seguidor'] as const;
export type TipoNotificacao = (typeof TIPOS_NOTIFICACAO)[number];

@Schema({ timestamps: true, collection: "notificacoes" })
export class Notificacao {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) usuarioId: Types.ObjectId;
  @Prop({ required: true, enum: [...TIPOS_NOTIFICACAO] }) tipo: string;
  @Prop({ required: true }) titulo: string;
  @Prop({ required: true }) corpo: string;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Roteiro' }) roteiroId?: Types.ObjectId;
  @Prop({ default: false }) lida: boolean;
}

export type NotificacaoDocument = HydratedDocument<Notificacao>;
export const NotificacaoSchema = SchemaFactory.createForClass(Notificacao);
NotificacaoSchema.index({ usuarioId: 1, lida: 1, createdAt: -1 });
