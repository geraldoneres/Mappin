import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Autenticado, ParseObjectIdPipe, UsuarioAtual, UsuarioAutenticado } from '../common/auth';
import { DecidirDenunciaDto, DenunciarDto, DenunciasService } from './denuncias.service';

@ApiTags('Denúncias e Moderação')
@Controller()
export class DenunciasController {
  constructor(private readonly denuncias: DenunciasService) {}

  @Post('roteiros/:id/denuncias')
  @Autenticado('criador', 'planejador')
  denunciar(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: DenunciarDto,
    @UsuarioAtual() u: UsuarioAutenticado,
  ) {
    return this.denuncias.denunciar(id, dto, u);
  }

  @Get('moderacao/denuncias')
  @Autenticado('moderador')
  listar(@Query('status') status?: string) {
    return this.denuncias.listar(status);
  }

  @Patch('moderacao/denuncias/:id')
  @Autenticado('moderador')
  decidir(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: DecidirDenunciaDto,
    @UsuarioAtual() u: UsuarioAutenticado,
  ) {
    return this.denuncias.decidir(id, dto, u);
  }
}
