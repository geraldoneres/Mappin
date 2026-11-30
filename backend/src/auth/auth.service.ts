import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { LoginDto, RegistrarDto } from './auth.dto';
import { UserDocument } from '../users/user.schema';

const BCRYPT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async registrar(dto: RegistrarDto) {
    const senhaHash = await bcrypt.hash(dto.senha, BCRYPT_ROUNDS);
    const user = await this.users.criar({
      nome: dto.nome,
      email: dto.email,
      senhaHash,
      perfil: dto.perfil,
    });
    return this.resposta(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users.buscarPorEmail(dto.email);
    const ok = user && (await bcrypt.compare(dto.senha, user.senhaHash));
    if (!user || !ok) throw new UnauthorizedException('E-mail ou senha inválidos.');
    return this.resposta(user);
  }

  private resposta(user: UserDocument) {
    const token = this.jwt.sign({ sub: user.id, nome: user.nome, perfil: user.perfil });
    return {
      token,
      user: { id: user.id, nome: user.nome, email: user.email, perfil: user.perfil },
    };
  }
}
