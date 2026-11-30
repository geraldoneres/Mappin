import { ForbiddenException } from '@nestjs/common';
import { AvaliacoesService } from './avaliacoes.service';

const usuario = { id: 'u1', nome: 'Maria', perfil: 'planejador' as const };

describe('AvaliacoesService', () => {
  let model: any;
  let roteiros: any;
  let notificacoes: any;
  let service: AvaliacoesService;

  beforeEach(() => {
    model = {
      findOneAndUpdate: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue({ nota: 5 }) }),
      aggregate: jest.fn().mockResolvedValue([{ media: 4.666, total: 3 }]),
    };
    roteiros = {
      obterPublicado: jest.fn().mockResolvedValue({
        autorId: { toString: () => 'autor1' },
        titulo: 'Lisboa',
      }),
      definirAvaliacao: jest.fn(),
    };
    notificacoes = { notificar: jest.fn() };
    service = new AvaliacoesService(model, roteiros, notificacoes);
  });

  it('salva a avaliação, recalcula a média e notifica o autor', async () => {
    await service.avaliar('507f1f77bcf86cd799439011', { nota: 5, comentario: 'Ótimo!' }, usuario);

    expect(roteiros.definirAvaliacao).toHaveBeenCalledWith('507f1f77bcf86cd799439011', 4.7, 3);
    expect(notificacoes.notificar).toHaveBeenCalledWith(
      expect.objectContaining({ usuarioId: 'autor1', tipo: 'comentario' }),
    );
  });

  it('não permite que o autor avalie o próprio roteiro', async () => {
    roteiros.obterPublicado.mockResolvedValue({ autorId: { toString: () => 'u1' }, titulo: 'X' });
    await expect(service.avaliar('507f1f77bcf86cd799439011', { nota: 5 }, usuario)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(model.findOneAndUpdate).not.toHaveBeenCalled();
  });
});
