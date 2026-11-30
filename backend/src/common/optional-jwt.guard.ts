import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * RF-016: valida o JWT se ele existir, mas não bloqueia visitantes sem token.
 * Com token válido, req.user é preenchido; caso contrário, fica null.
 */
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<T = any>(_err: any, user: T): T | null {
    return user || null;
  }
}