import { BadRequestException, NotFoundException } from '@nestjs/common';
import { SeguidoresService } from './seguidores.service';

const planejador = { id: 'p1', nome: 'Maria', perfil: 'planejador' as const };

function findMock(resultado: unknown) {
  return { select: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(resultado) }) };
}

describe('SeguidoresService', () => {
  let model: any;
  let users: any;
  let notificacoes: any;
  let service: SeguidoresService;

  beforeEach(() => {
    model = { updateOne: jest.fn(), deleteOne: jest.fn(), find: jest.fn() };
    users = {
      buscarPorId: jest.fn().mockResolvedValue({ id: 'c1', perfil: 'criador' }),
      ajustarSeguidores: jest.fn(),
      listarPublicosPorIds: jest.fn(),
    };
    notificacoes = { notificar: jest.fn() };
    service = new SeguidoresService(model, users, notificacoes);
  });

  it('segue um criador: cria a relação, atualiza contadores e notifica o criador', async () => {
    model.updateOne.mockResolvedValue({ upsertedCount: 1 });

    await service.seguir('c1', planejador);

    expect(model.updateOne).toHaveBeenCalledWith(
      { seguidorId: 'p1', seguidoId: 'c1' },
      expect.anything(),
      { upsert: true },
    );
    expect(users.ajustarSeguidores).toHaveBeenCalledWith('p1', 'c1', 1);
    expect(notificacoes.notificar).toHaveBeenCalledWith(
      expect.objectContaining({ usuarioId: 'c1', tipo: 'novo_seguidor' }),
    );
  });

  it('é idempotente: seguir de novo não altera contadores nem notifica', async () => {
    model.updateOne.mockResolvedValue({ upsertedCount: 0 });
    await service.seguir('c1', planejador);
    expect(users.ajustarSeguidores).not.toHaveBeenCalled();
    expect(notificacoes.notificar).not.toHaveBeenCalled();
  });

  it('não permite seguir a si mesmo', async () => {
    await expect(service.seguir('p1', planejador)).rejects.toBeInstanceOf(BadRequestException);
    expect(model.updateOne).not.toHaveBeenCalled();
  });

  it('só permite seguir usuários com perfil de criador', async () => {
    users.buscarPorId.mockResolvedValue({ id: 'x1', perfil: 'planejador' });
    await expect(service.seguir('x1', planejador)).rejects.toBeInstanceOf(BadRequestException);
    expect(model.updateOne).not.toHaveBeenCalled();
  });

  it('propaga 404 quando o usuário a seguir não existe', async () => {
    users.buscarPorId.mockRejectedValue(new NotFoundException('Usuário não encontrado.'));
    await expect(service.seguir('c9', planejador)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('deixar de seguir decrementa os contadores apenas se a relação existia', async () => {
    model.deleteOne.mockResolvedValue({ deletedCount: 1 });
    await service.deixarDeSeguir('c1', planejador);
    expect(users.ajustarSeguidores).toHaveBeenCalledWith('p1', 'c1', -1);

    users.ajustarSeguidores.mockClear();
    model.deleteOne.mockResolvedValue({ deletedCount: 0 });
    await service.deixarDeSeguir('c1', planejador);
    expect(users.ajustarSeguidores).not.toHaveBeenCalled();
  });

  it('lista os criadores seguidos sem expor o e-mail', async () => {
    model.find.mockReturnValue(findMock([{ seguidoId: { toString: () => 'c1' } }]));
    users.listarPublicosPorIds.mockResolvedValue([
      { id: 'c1', nome: 'Joao', perfil: 'criador', totalSeguidores: 3, email: 'nao@deve.sair' },
    ]);

    const lista = await service.listarSeguindo('p1');

    expect(users.listarPublicosPorIds).toHaveBeenCalledWith(['c1']);
    expect(lista).toEqual([{ id: 'c1', nome: 'Joao', perfil: 'criador', totalSeguidores: 3 }]);
  });

  it('devolve os ids dos seguidores de um criador', async () => {
    model.find.mockReturnValue(
      findMock([{ seguidorId: { toString: () => 'p1' } }, { seguidorId: { toString: () => 'p2' } }]),
    );
    expect(await service.idsSeguidores('c1')).toEqual(['p1', 'p2']);
    expect(model.find).toHaveBeenCalledWith({ seguidoId: 'c1' });
  });
});
