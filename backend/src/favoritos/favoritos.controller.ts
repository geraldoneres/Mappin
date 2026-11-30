import { Controller, Delete, Get, HttpCode, Param, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Autenticado, ParseObjectIdPipe, UsuarioAtual, UsuarioAutenticado } from '../common/auth';
import { FavoritosService } from './favoritos.service';

@ApiTags('Favoritos')
@Controller()
@Autenticado('criador', 'planejador')
export class FavoritosController {
  constructor(private readonly favoritos: FavoritosService) {}

  @Get('favoritos')
  listar(@UsuarioAtual() u: UsuarioAutenticado) {
    return this.favoritos.listar(u.id);
  }

  @Put('roteiros/:id/favorito')
  @HttpCode(204)
  favoritar(@Param('id', ParseObjectIdPipe) id: string, @UsuarioAtual() u: UsuarioAutenticado) {
    return this.favoritos.favoritar(id, u);
  }

  @Delete('roteiros/:id/favorito')
  @HttpCode(204)
  desfavoritar(@Param('id', ParseObjectIdPipe) id: string, @UsuarioAtual() u: UsuarioAutenticado) {
    return this.favoritos.desfavoritar(id, u);
  }
}
