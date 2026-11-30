import { Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Autenticado, ParseObjectIdPipe, UsuarioAtual, UsuarioAutenticado } from '../common/auth';
import { NotificacoesService } from './notificacoes.service';

@ApiTags('Notificações')
@Controller('notificacoes')
@Autenticado()
export class NotificacoesController {
  constructor(private readonly notificacoes: NotificacoesService) {}

  @Get()
  listar(@UsuarioAtual() u: UsuarioAutenticado) {
    return this.notificacoes.listar(u.id);
  }

  @Patch(':id/lida')
  lida(@Param('id', ParseObjectIdPipe) id: string, @UsuarioAtual() u: UsuarioAutenticado) {
    return this.notificacoes.marcarComoLida(id, u.id);
  }
}
