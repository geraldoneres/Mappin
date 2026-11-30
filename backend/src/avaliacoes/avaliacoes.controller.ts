import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Autenticado, ParseObjectIdPipe, UsuarioAtual, UsuarioAutenticado } from '../common/auth';
import { AvaliacoesService, AvaliarDto } from './avaliacoes.service';

@ApiTags('Avaliações')
@Controller('roteiros/:id/avaliacoes')
export class AvaliacoesController {
  constructor(private readonly avaliacoes: AvaliacoesService) {}

  @Get()
  listar(@Param('id', ParseObjectIdPipe) id: string) {
    return this.avaliacoes.listar(id);
  }

  @Post()
  @Autenticado('criador', 'planejador')
  avaliar(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AvaliarDto,
    @UsuarioAtual() u: UsuarioAutenticado,
  ) {
    return this.avaliacoes.avaliar(id, dto, u);
  }
}
