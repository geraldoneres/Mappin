import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  Autenticado,
  ParseObjectIdPipe,
  UsuarioAtual,
  UsuarioAutenticado,
} from '../common/auth';
import { RoteirosService } from './roteiros.service';
import {
  AtualizarRoteiroDto,
  BuscarRoteirosDto,
  CriarRoteiroDto,
  PaginacaoDto,
} from './dto/roteiro.dto';

@ApiTags('Roteiros')
@Controller('roteiros')
export class RoteirosController {
  constructor(private readonly roteiros: RoteirosService) {}

  @Post()
  @Autenticado('criador')
  criar(@Body() dto: CriarRoteiroDto, @UsuarioAtual() u: UsuarioAutenticado) {
    return this.roteiros.criar(dto, u);
  }

  @Get()
  buscar(@Query() filtros: BuscarRoteirosDto) {
    return this.roteiros.buscar(filtros);
  }

  @Get('me')
  @Autenticado()
  meus(@UsuarioAtual() u: UsuarioAutenticado) {
    return this.roteiros.listarDoAutor(u.id);
  }

  // RF-013: declarado antes de ':id' para não ser capturado por aquela rota
  @Get('feed')
  @Autenticado('criador', 'planejador')
  feed(@Query() filtros: PaginacaoDto, @UsuarioAtual() u: UsuarioAutenticado) {
    return this.roteiros.feed(u.id, filtros);
  }

  @Get(':id')
  obter(@Param('id', ParseObjectIdPipe) id: string) {
    return this.roteiros.obterPublicado(id);
  }

  @Patch(':id')
  @Autenticado('criador', 'planejador')
  atualizar(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AtualizarRoteiroDto,
    @UsuarioAtual() u: UsuarioAutenticado,
  ) {
    return this.roteiros.atualizar(id, dto, u);
  }

  @Delete(':id')
  @HttpCode(204)
  @Autenticado()
  remover(@Param('id', ParseObjectIdPipe) id: string, @UsuarioAtual() u: UsuarioAutenticado) {
    return this.roteiros.remover(id, u);
  }

  @Post(':id/duplicar')
  @Autenticado('criador', 'planejador')
  duplicar(@Param('id', ParseObjectIdPipe) id: string, @UsuarioAtual() u: UsuarioAutenticado) {
    return this.roteiros.duplicar(id, u);
  }
}
