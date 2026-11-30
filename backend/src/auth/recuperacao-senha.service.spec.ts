import { BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { hashToken, MENSAGEM_ESQUECI_SENHA, RecuperacaoSenhaService } from './recuperacao-senha.service';

describe('RecuperacaoSenhaService', () => {
  let model: any;
  let users: any;
  let email: any;
  let configValores: Record<string, string>;
  let service: RecuperacaoSenhaService;

  beforeEach(() => {
    model = { deleteMany: jest.fn(), create: jest.fn(), findOneAndUpdate: jest.fn() };
    users = { buscarPorEmail: jest.fn(), atualizarSenha: jest.fn() };
    email = { enviarRecuperacaoSenha: jest.fn() };
    configValores = {};
    const config: any = { get: jest.fn((k: string, padrao?: string) => configValores[k] ?? padrao) };
    service = new RecuperacaoSenhaService(model, users, email, config);
  });

  describe('solicitar', () => {
    it('para e-mail cadastrado: grava só o hash do token, com validade, e envia o link', async () => {
      users.buscarPorEmail.mockResolvedValue({ id: 'u1', nome: 'Ana', email: 'ana@x.com' });
      const antes = Date.now();

      const res = await service.solicitar('ana@x.com');

      expect(model.deleteMany).toHaveBeenCalledWith({ usuarioId: 'u1' });
      const salvo = model.create.mock.calls[0][0];
      const link: string = email.enviarRecuperacaoSenha.mock.calls[0][2];
      const token = new URL(link).searchParams.get('token')!;

      expect(token).toMatch(/^[0-9a-f]{64}$/);
      expect(salvo.tokenHash).toBe(hashToken(token));
      expect(salvo.tokenHash).not.toBe(token);
      expect(salvo.expiraEm.getTime()).toBeGreaterThanOrEqual(antes + 29 * 60 * 1000);
      expect(salvo.expiraEm.getTime()).toBeLessThanOrEqual(Date.now() + 30 * 60 * 1000);
      expect(res).toEqual({ message: MENSAGEM_ESQUECI_SENHA });
    });

    it('para e-mail inexistente: mesma resposta e nada é gravado nem enviado', async () => {
      users.buscarPorEmail.mockResolvedValue(null);

      const res = await service.solicitar('ninguem@x.com');

      expect(res).toEqual({ message: MENSAGEM_ESQUECI_SENHA });
      expect(model.create).not.toHaveBeenCalled();
      expect(email.enviarRecuperacaoSenha).not.toHaveBeenCalled();
    });

    it('só devolve o token na resposta com a flag de desenvolvimento ligada', async () => {
      users.buscarPorEmail.mockResolvedValue({ id: 'u1', nome: 'Ana', email: 'ana@x.com' });
      configValores.RECUPERACAO_RETORNAR_TOKEN = 'true';
      expect((await service.solicitar('ana@x.com')).tokenDev).toMatch(/^[0-9a-f]{64}$/);

      configValores.NODE_ENV = 'production';
      expect((await service.solicitar('ana@x.com')).tokenDev).toBeUndefined();
    });
  });

  describe('redefinir', () => {
    it('com token válido: consome o token e grava o hash da nova senha', async () => {
      model.findOneAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ usuarioId: { toString: () => 'u1' } }),
      });

      await service.redefinir('a'.repeat(64), 'novaSenha123');

      const filtro = model.findOneAndUpdate.mock.calls[0][0];
      expect(filtro.tokenHash).toBe(hashToken('a'.repeat(64)));
      expect(filtro.usado).toBe(false);
      expect(filtro.expiraEm.$gt).toBeInstanceOf(Date);
      expect(model.findOneAndUpdate.mock.calls[0][1]).toEqual({ $set: { usado: true } });

      const [id, senhaHash] = users.atualizarSenha.mock.calls[0];
      expect(id).toBe('u1');
      expect(await bcrypt.compare('novaSenha123', senhaHash)).toBe(true);
    });

    it('com token inválido, expirado ou já usado: 400 e a senha não muda', async () => {
      model.findOneAndUpdate.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

      await expect(service.redefinir('b'.repeat(64), 'novaSenha123')).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(users.atualizarSenha).not.toHaveBeenCalled();
    });
  });
});
