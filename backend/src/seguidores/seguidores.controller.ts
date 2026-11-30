import { Controller, Delete, Get, HttpCode, Param, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Autenticado, ParseObjectIdPipe, UsuarioAtual, UsuarioAutenticado } from '../common/auth';
import { SeguidoresService } from './seguidores.service';

@ApiTags('Seguidores')
@Controller('users')
@Autenticado('criador', 'planejador')
export class SeguidoresController {
  constructor(private readonly seguidores: SeguidoresService) {}

  @Get('me/seguindo')
  listar(@UsuarioAtual() u: UsuarioAutenticado) {
    return this.seguidores.listarSeguindo(u.id);
  }

  @Put(':id/seguir')
  @HttpCode(204)
  seguir(@Param('id', ParseObjectIdPipe) id: string, @UsuarioAtual() u: UsuarioAutenticado) {
    return this.seguidores.seguir(id, u);
  }

  @Delete(':id/seguir')
  @HttpCode(204)
  deixarDeSeguir(@Param('id', ParseObjectIdPipe) id: string, @UsuarioAtual() u: UsuarioAutenticado) {
    return this.seguidores.deixarDeSeguir(id, u);
  }
}
