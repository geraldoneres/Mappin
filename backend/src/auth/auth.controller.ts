import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RecuperacaoSenhaService } from './recuperacao-senha.service';
import { EsqueciSenhaDto, LoginDto, RedefinirSenhaDto, RegistrarDto } from './auth.dto';

@ApiTags('Autenticação')
@Controller()
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly recuperacao: RecuperacaoSenhaService,
  ) {}

  @Post('users/register')
  registrar(@Body() dto: RegistrarDto) {
    return this.auth.registrar(dto);
  }

  @Post('auth/login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  // RF-014: sempre 202, exista o e-mail ou não
  @Post('auth/esqueci-senha')
  @HttpCode(202)
  esqueciSenha(@Body() dto: EsqueciSenhaDto) {
    return this.recuperacao.solicitar(dto.email);
  }

  @Post('auth/redefinir-senha')
  @HttpCode(200)
  redefinirSenha(@Body() dto: RedefinirSenhaDto) {
    return this.recuperacao.redefinir(dto.token, dto.novaSenha);
  }
}
