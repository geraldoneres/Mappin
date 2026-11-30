import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

@Schema({ _id: false })
export class Ponto {
  @Prop({ required: true }) nome: string;
  @Prop({ required: true }) lat: number;
  @Prop({ required: true }) lng: number;
}

@Schema({ _id: false })
export class Etapa {
  @Prop({ required: true }) dia: number;
  @Prop({ type: [String], default: [] }) atividades: string[];
  @Prop({ type: [String], default: [] }) dicas: string[];
  @Prop({ type: [String], default: [] }) fotos: string[];
  @Prop({ type: [SchemaFactory.createForClass(Ponto)], default: [] }) pontos: Ponto[];
}

@Schema({ timestamps: true })
export class Roteiro {
  @Prop({ required: true, trim: true }) titulo: string;
  @Prop({ required: true, trim: true }) destino: string;
  @Prop({ required: true }) duracao: number;
  @Prop({ required: true }) orcamento: number;
  @Prop({ trim: true, lowercase: true }) estilo?: string;
  @Prop({ type: [SchemaFactory.createForClass(Etapa)], default: [] }) etapas: Etapa[];

  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) autorId: Types.ObjectId;
  @Prop({ required: true }) autorNome: string;

  @Prop({ default: 0 }) avaliacaoMedia: number;
  @Prop({ default: 0 }) totalAvaliacoes: number;
  @Prop({ default: 0 }) totalFavoritos: number;

  @Prop({ enum: ['publicado', 'removido'], default: 'publicado' }) status: string;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Roteiro', default: null }) duplicadoDe: Types.ObjectId | null;
}

export type RoteiroDocument = HydratedDocument<Roteiro>;
export const RoteiroSchema = SchemaFactory.createForClass(Roteiro);

RoteiroSchema.index({ titulo: 'text', destino: 'text' }, { default_language: 'portuguese' });
RoteiroSchema.index({ status: 1, destino: 1, duracao: 1, orcamento: 1 });
RoteiroSchema.index({ status: 1, avaliacaoMedia: -1 });
RoteiroSchema.index({ autorId: 1, createdAt: -1 });
