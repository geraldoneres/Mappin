
import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  Autenticado,
  UsuarioAtual,
  UsuarioAutenticado,
} from '../common/auth';
import { OptionalJwtAuthGuard } from '../common/optional-jwt.guard';
import { UsersService } from './users.service';
import { AtualizarPerfilDto } from './users.dto';
import { UserDocument } from './user.schema';

export const perfilPublico = (u: UserDocument) => ({
  id: u.id,
  nome: u.nome,
  email: u.email,
  perfil: u.perfil,
  preferencias: u.preferencias,
  totalSeguidores: u.totalSeguidores ?? 0,
  totalSeguindo: u.totalSeguindo ?? 0,

  // RF-015: dados do perfil
  bio: u.bio ?? '',
  fotoPerfilUrl: u.fotoPerfilUrl ?? '',
});

@ApiTags('Usuários')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  @Autenticado()
  async me(@UsuarioAtual() u: UsuarioAutenticado) {
    const usuario = await this.users.buscarPorId(u.id);
    return perfilPublico(usuario);
  }

  @Patch('me')
  @Autenticado()
  async atualizar(
    @UsuarioAtual() u: UsuarioAutenticado,
    @Body() dto: AtualizarPerfilDto,
  ) {
    const usuario = await this.users.atualizar(u.id, dto);
    return perfilPublico(usuario);
  }

  // RF-016: IMPORTANTE manter estas rotas DEPOIS de 'me', senão ':id' captura 'me'.
  // Autenticação opcional: o perfil é público, mas com token informamos ehDono/seguindo.
  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  obterPerfilPublico(@Param('id') id: string, @Req() req: any) {
    return this.users.obterPerfilPublico(id, req.user?.id);
  }

  @Get(':id/roteiros')
  listarRoteiros(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.users.listarRoteirosPublicadosDoUsuario(
      id,
      Math.max(page, 1),
      Math.min(Math.max(limit, 1), 50),
    );
  }
}
