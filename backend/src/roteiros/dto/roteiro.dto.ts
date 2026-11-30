import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class PontoDto {
  @ApiProperty({ example: 'Time Out Market' }) @IsString() nome: string;
  @ApiProperty({ example: 38.7068 }) @IsLatitude() lat: number;
  @ApiProperty({ example: -9.1459 }) @IsLongitude() lng: number;
}

export class EtapaDto {
  @ApiProperty({ example: 1 }) @IsInt() @Min(1) dia: number;
  @ApiProperty({ example: ['Check-in no Bairro Alto', 'Jantar no Time Out Market'] }) @IsArray() @IsString({ each: true }) atividades: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) dicas?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) fotos?: string[];
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => PontoDto) pontos?: PontoDto[];
}

export class CriarRoteiroDto {
  @ApiProperty({ example: '7 dias inesquecíveis em Lisboa' }) @IsString() @MinLength(3) titulo: string;
  @ApiProperty({ example: 'Lisboa, Portugal' }) @IsString() @MinLength(2) destino: string;
  @ApiProperty({ example: 7, description: 'Duração em dias' }) @IsInt() @Min(1) duracao: number;
  @ApiProperty({ example: 4500, description: 'Orçamento total em reais' }) @IsNumber() @Min(0) orcamento: number;
  @ApiPropertyOptional({ example: 'cultural' }) @IsOptional() @IsString() estilo?: string;
  @ApiProperty({ type: () => [EtapaDto] }) @IsArray() @ArrayMaxSize(60) @ValidateNested({ each: true }) @Type(() => EtapaDto) etapas: EtapaDto[];
}

export class AtualizarRoteiroDto {
  @IsOptional() @IsString() @MinLength(3) titulo?: string;
  @IsOptional() @IsString() @MinLength(2) destino?: string;
  @IsOptional() @IsInt() @Min(1) duracao?: number;
  @IsOptional() @IsNumber() @Min(0) orcamento?: number;
  @IsOptional() @IsString() estilo?: string;
  @IsOptional() @IsArray() @ArrayMaxSize(60) @ValidateNested({ each: true }) @Type(() => EtapaDto) etapas?: EtapaDto[];
}

// RF-013: paginação do feed de criadores seguidos
export class PaginacaoDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit?: number;
}

export class BuscarRoteirosDto {
  @IsOptional() @IsString() destino?: string;
  @IsOptional() @IsString() q?: string;
  @IsOptional() @IsString() estilo?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) duracao?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) orcamentoMax?: number;
  @IsOptional() @IsIn(['recentes', 'avaliacao']) ordenar?: 'recentes' | 'avaliacao';
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit?: number;
}
