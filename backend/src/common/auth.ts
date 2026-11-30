import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  PipeTransform,
  BadRequestException,
  SetMetadata,
  UseGuards,
  applyDecorators,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth } from '@nestjs/swagger';
import { isValidObjectId } from 'mongoose';

export type Perfil = 'criador' | 'planejador' | 'moderador';

export interface UsuarioAutenticado {
  id: string;
  nome: string;
  perfil: Perfil;
}

export const ROLES_KEY = 'perfis';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const perfis = this.reflector.getAllAndOverride<Perfil[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!perfis || perfis.length === 0) return true;
    const { user } = context.switchToHttp().getRequest();
    if (!perfis.includes(user?.perfil)) {
      throw new ForbiddenException('Seu perfil não tem permissão para esta ação.');
    }
    return true;
  }
}

export const Autenticado = (...perfis: Perfil[]) =>
  applyDecorators(
    SetMetadata(ROLES_KEY, perfis),
    UseGuards(AuthGuard('jwt'), RolesGuard),
    ApiBearerAuth(),
  );

export const UsuarioAtual = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): UsuarioAutenticado =>
    ctx.switchToHttp().getRequest().user,
);

@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!isValidObjectId(value)) throw new BadRequestException('Identificador inválido.');
    return value;
  }
}
