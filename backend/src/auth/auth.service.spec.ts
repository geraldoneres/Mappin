import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';

describe('AuthService', () => {
  let users: jest.Mocked<Pick<UsersService, 'criar' | 'buscarPorEmail'>>;
  let jwt: jest.Mocked<Pick<JwtService, 'sign'>>;
  let service: AuthService;

  beforeEach(() => {
    users = { criar: jest.fn(), buscarPorEmail: jest.fn() };
    jwt = { sign: jest.fn().mockReturnValue('token.jwt') };
    service = new AuthService(users as any, jwt as any);
  });

  it('registra o usuário guardando apenas o hash da senha e devolve o token', async () => {
    users.criar.mockImplementation(async (d: any) => ({ id: 'u1', ...d }) as any);

    const res = await service.registrar({
      nome: 'Ana',
      email: 'ana@x.com',
      senha: 'senha-forte-1',
      perfil: 'criador',
    });

    const dadosSalvos = users.criar.mock.calls[0][0];
    expect(dadosSalvos.senhaHash).not.toBe('senha-forte-1');
    expect(await bcrypt.compare('senha-forte-1', dadosSalvos.senhaHash)).toBe(true);
    expect(res.token).toBe('token.jwt');
    expect(res.user).toEqual({ id: 'u1', nome: 'Ana', email: 'ana@x.com', perfil: 'criador' });
    expect(res.user).not.toHaveProperty('senhaHash');
  });

  it('propaga conflito quando o e-mail já existe', async () => {
    users.criar.mockRejectedValue(new ConflictException('E-mail já cadastrado.'));
    await expect(
      service.registrar({ nome: 'Ana', email: 'ana@x.com', senha: '12345678', perfil: 'criador' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('faz login com credenciais corretas', async () => {
    const senhaHash = await bcrypt.hash('senha-forte-1', 4);
    users.buscarPorEmail.mockResolvedValue({
      id: 'u1',
      nome: 'Ana',
      email: 'ana@x.com',
      perfil: 'planejador',
      senhaHash,
    } as any);

    const res = await service.login({ email: 'ana@x.com', senha: 'senha-forte-1' });
    expect(jwt.sign).toHaveBeenCalledWith({ sub: 'u1', nome: 'Ana', perfil: 'planejador' });
    expect(res.token).toBe('token.jwt');
  });

  it('rejeita senha incorreta', async () => {
    const senhaHash = await bcrypt.hash('outra', 4);
    users.buscarPorEmail.mockResolvedValue({ id: 'u1', senhaHash } as any);
    await expect(service.login({ email: 'ana@x.com', senha: 'errada' })).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejeita usuário inexistente com a mesma mensagem', async () => {
    users.buscarPorEmail.mockResolvedValue(null);
    await expect(service.login({ email: 'x@x.com', senha: 'qualquer' })).rejects.toThrow(
      'E-mail ou senha inválidos.',
    );
  });
});
