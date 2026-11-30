import { FavoritosService } from './favoritos.service';

const usuario = { id: 'u1', nome: 'Maria', perfil: 'planejador' as const };

describe('FavoritosService', () => {
  let model: any;
  let roteiros: any;
  let notificacoes: any;
  let service: FavoritosService;

  beforeEach(() => {
    model = { updateOne: jest.fn(), deleteOne: jest.fn(), find: jest.fn() };
    roteiros = {
      obterPublicado: jest.fn().mockResolvedValue({ autorId: { toString: () => 'autor1' }, titulo: 'Lisboa' }),
      ajustarFavoritos: jest.fn(),
      listarPorIds: jest.fn(),
    };
    notificacoes = { notificar: jest.fn() };
    service = new FavoritosService(model, roteiros, notificacoes);
  });

  it('incrementa o contador e notifica o autor no primeiro favorito', async () => {
    model.updateOne.mockResolvedValue({ upsertedCount: 1 });
    await service.favoritar('r1', usuario);
    expect(roteiros.ajustarFavoritos).toHaveBeenCalledWith('r1', 1);
    expect(notificacoes.notificar).toHaveBeenCalledWith(
      expect.objectContaining({ usuarioId: 'autor1', tipo: 'curtida' }),
    );
  });

  it('é idempotente: favoritar de novo não altera contador nem notifica', async () => {
    model.updateOne.mockResolvedValue({ upsertedCount: 0 });
    await service.favoritar('r1', usuario);
    expect(roteiros.ajustarFavoritos).not.toHaveBeenCalled();
    expect(notificacoes.notificar).not.toHaveBeenCalled();
  });

  it('decrementa o contador apenas se havia favorito', async () => {
    model.deleteOne.mockResolvedValue({ deletedCount: 1 });
    await service.desfavoritar('r1', usuario);
    expect(roteiros.ajustarFavoritos).toHaveBeenCalledWith('r1', -1);

    roteiros.ajustarFavoritos.mockClear();
    model.deleteOne.mockResolvedValue({ deletedCount: 0 });
    await service.desfavoritar('r1', usuario);
    expect(roteiros.ajustarFavoritos).not.toHaveBeenCalled();
  });
});
