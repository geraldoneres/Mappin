import { ConflictException } from '@nestjs/common';
import { DenunciasService } from './denuncias.service';

const usuario = { id: 'u1', nome: 'Maria', perfil: 'planejador' as const };
const moderador = { id: 'm1', nome: 'Mod', perfil: 'moderador' as const };

describe('DenunciasService', () => {
  let model: any;
  let roteiros: any;
  let service: DenunciasService;

  beforeEach(() => {
    model = { create: jest.fn(), findById: jest.fn(), find: jest.fn() };
    roteiros = { obterPublicado: jest.fn().mockResolvedValue({}), marcarRemovido: jest.fn() };
    service = new DenunciasService(model, roteiros);
  });

  it('registra a denúncia como pendente', async () => {
    model.create.mockResolvedValue({ status: 'pendente' });
    await service.denunciar('r1', { motivo: 'spam' }, usuario);
    expect(model.create).toHaveBeenCalledWith(
      expect.objectContaining({ roteiroId: 'r1', denuncianteId: 'u1', motivo: 'spam' }),
    );
  });

  it('bloqueia denúncia duplicada do mesmo usuário', async () => {
    model.create.mockRejectedValue({ code: 11000 });
    await expect(service.denunciar('r1', { motivo: 'spam' }, usuario)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('remove o roteiro quando a denúncia é procedente', async () => {
    const doc: any = { status: 'pendente', roteiroId: { toString: () => 'r1' }, save: jest.fn() };
    model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(doc) });

    await service.decidir('d1', { decisao: 'remover' }, moderador);

    expect(doc.status).toBe('procedente');
    expect(roteiros.marcarRemovido).toHaveBeenCalledWith('r1');
  });

  it('mantém o roteiro quando a denúncia é improcedente', async () => {
    const doc: any = { status: 'pendente', roteiroId: { toString: () => 'r1' }, save: jest.fn() };
    model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(doc) });

    await service.decidir('d1', { decisao: 'manter' }, moderador);

    expect(doc.status).toBe('improcedente');
    expect(roteiros.marcarRemovido).not.toHaveBeenCalled();
  });

  it('não reanalisa denúncia já decidida', async () => {
    model.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ status: 'procedente' }),
    });
    await expect(service.decidir('d1', { decisao: 'manter' }, moderador)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
