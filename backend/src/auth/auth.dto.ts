import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsHexadecimal, IsIn, IsString, Length, MinLength } from 'class-validator';

export class RegistrarDto {
  @ApiProperty({ example: 'Maria Souza' }) @IsString() @MinLength(2) nome: string;
  @ApiProperty({ example: 'maria@exemplo.com' }) @IsEmail() email: string;
  @ApiProperty({ example: 'senha1234', minLength: 8 }) @IsString() @MinLength(8, { message: 'A senha deve ter no mínimo 8 caracteres.' }) senha: string;
  @ApiProperty({ enum: ['criador', 'planejador'], example: 'criador' }) @IsIn(['criador', 'planejador']) perfil: 'criador' | 'planejador';
}

export class LoginDto {
  @ApiProperty({ example: 'maria@exemplo.com' }) @IsEmail() email: string;
  @ApiProperty({ example: 'senha1234' }) @IsString() senha: string;
}

// RF-014: recuperação de senha
export class EsqueciSenhaDto {
  @ApiProperty({ example: 'maria@exemplo.com' }) @IsEmail() email: string;
}

export class RedefinirSenhaDto {
  @ApiProperty({ description: 'Token recebido no link do e-mail (64 caracteres hexadecimais)' })
  @IsHexadecimal({ message: 'Token inválido ou expirado.' })
  @Length(64, 64, { message: 'Token inválido ou expirado.' })
  token: string;

  @ApiProperty({ example: 'novaSenha123', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'A senha deve ter no mínimo 8 caracteres.' })
  novaSenha: string;
}
