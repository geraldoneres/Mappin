import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

/**
 * RF-014: token de redefinição de senha.
 * Só o hash SHA-256 do token é gravado; o token em si vai apenas no link enviado ao usuário.
 */
@Schema({ timestamps: true, collection: 'tokens_recuperacao' })
export class TokenRecuperacao {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) usuarioId: Types.ObjectId;
  @Prop({ required: true }) tokenHash: string;
  @Prop({ required: true }) expiraEm: Date;
  @Prop({ default: false }) usado: boolean;
}

export type TokenRecuperacaoDocument = HydratedDocument<TokenRecuperacao>;
export const TokenRecuperacaoSchema = SchemaFactory.createForClass(TokenRecuperacao);

// Busca do token na redefinição (um hash corresponde a um único token)
TokenRecuperacaoSchema.index({ tokenHash: 1 }, { unique: true });
// Índice TTL: o próprio MongoDB apaga o documento quando expiraEm passa
TokenRecuperacaoSchema.index({ expiraEm: 1 }, { expireAfterSeconds: 0 });
// Invalidação dos tokens anteriores do mesmo usuário
TokenRecuperacaoSchema.index({ usuarioId: 1 });
