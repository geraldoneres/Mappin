
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class PreferenciasDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  estilos?: string[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  orcamentoMedio?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  destinosInteresse?: string[];
}

export class AtualizarPerfilDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  nome?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => PreferenciasDto)
  preferencias?: PreferenciasDto;

  // RF-015: biografia opcional de até 300 caracteres
  @IsOptional()
  @IsString()
  @MaxLength(300)
  bio?: string;

  // RF-015: aceita URLs HTTP ou HTTPS
  @IsOptional()
  @IsString()
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true },
    { message: 'A foto de perfil deve ser uma URL HTTP ou HTTPS válida.' },
  )
  fotoPerfilUrl?: string;
}
