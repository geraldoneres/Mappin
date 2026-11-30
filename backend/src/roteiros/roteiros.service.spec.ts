import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { RoteirosService } from './roteiros.service';

const autor = { id: 'a1', nome: 'Ana', perfil: 'criador' as const };

function queryMock(resultado: unknown) {
  const q: any = {};
  for (const m of ['select', 'sort', 'skip', 'limit']) q[m] = jest.fn().mockReturnValue(q);
  q.exec = jest.fn().mockResolvedValue(resultado);
  return q;
}

describe('RoteirosService', () => {
  let model: any;
  let seguidores: any;
  let notificacoes: any;
  let service: RoteirosService;

  beforeEach(() => {
    model = {
      create: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      countDocuments: jest.fn().mockResolvedValue(0),
      updateOne: jest.fn(),
    };
    seguidores = { idsSeguidores: jest.fn().mockResolvedValue([]), idsSeguidos: jest.fn() };
    notificacoes = { notificarVarios: jest.fn() };
    service = new RoteirosService(model, seguidores, notificacoes);
  });

  it('cria o roteiro associando autor e nome', async () => {
    model.create.mockResolvedValue({ id: 'r1', titulo: 'Lisboa' });
    await service.criar(
      { titulo: 'Lisboa', destino: 'Lisboa', duracao: 7, orcamento: 4500, etapas: [] },
      autor,
    );
    expect(model.create).toHaveBeenCalledWith(
      expect.objectContaining({ autorId: 'a1', autorNome: 'Ana', titulo: 'Lisboa' }),
    );
  });

  it('ao criar, notifica os seguidores do criador (RF-013)', async () => {
    model.create.mockResolvedValue({ id: 'r1', titulo: 'Lisboa' });
    seguidores.idsSeguidores.mockResolvedValue(['p1', 'p2']);

    await service.criar(
      { titulo: 'Lisboa', destino: 'Lisboa', duracao: 7, orcamento: 4500, etapas: [] },
      autor,
    );

    expect(seguidores.idsSeguidores).toHaveBeenCalledWith('a1');
    expect(notificacoes.notificarVarios).toHaveBeenCalledWith(
      ['p1', 'p2'],
      expect.objectContaining({ tipo: 'novo_roteiro', roteiroId: 'r1' }),
    );
  });

  it('monta filtros de busca e paginação', async () => {
    model.find.mockReturnValue(queryMock([{ id: 'r1' }]));
    model.countDocuments.mockResolvedValue(1);

    const res = await service.buscar({
      destino: 'Lis.boa',
      duracao: 7,
      orcamentoMax: 5000,
      estilo: 'Cultural',
      page: 2,
      limit: 5,
    });

    const filtro = model.find.mock.calls[0][0];
    expect(filtro.status).toBe('publicado');
    expect(filtro.destino.$regex).toBe('Lis\\.boa');
    expect(filtro.duracao).toBe(7);
    expect(filtro.orcamento).toEqual({ $lte: 5000 });
    expect(filtro.estilo).toBe('cultural');
    expect(res).toMatchObject({ total: 1, page: 2, limit: 5 });
  });

  it('feed traz só roteiros publicados dos criadores seguidos, mais recentes primeiro (RF-013)', async () => {
    seguidores.idsSeguidos.mockResolvedValue(['c1', 'c2']);
    const q = queryMock([{ id: 'r9' }]);
    model.find.mockReturnValue(q);
    model.countDocuments.mockResolvedValue(1);

    const res = await service.feed('p1', { page: 1, limit: 10 });

    expect(model.find).toHaveBeenCalledWith({ status: 'publicado', autorId: { $in: ['c1', 'c2'] } });
    expect(q.sort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(res).toMatchObject({ total: 1, page: 1, limit: 10 });
  });

  it('feed vazio quando o usuário não segue ninguém, sem consultar roteiros', async () => {
    seguidores.idsSeguidos.mockResolvedValue([]);
    const res = await service.feed('p1', {});
    expect(res).toEqual({ total: 0, page: 1, limit: 10, resultados: [] });
    expect(model.find).not.toHaveBeenCalled();
  });

  it('lança 404 quando o roteiro não existe ou foi removido', async () => {
    model.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });
    await expect(service.obterPublicado('x')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('impede que outro usuário edite o roteiro', async () => {
    model.findOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ autorId: { toString: () => 'outro' } }),
    });
    await expect(service.atualizar('r1', { titulo: 'Novo' }, autor)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('permite ao moderador remover roteiro de terceiros (remoção lógica)', async () => {
    const doc: any = { autorId: { toString: () => 'outro' }, status: 'publicado', save: jest.fn() };
    model.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(doc) });
    await service.remover('r1', { id: 'm1', nome: 'Mod', perfil: 'moderador' });
    expect(doc.status).toBe('removido');
    expect(doc.save).toHaveBeenCalled();
  });

  it('duplica o roteiro para o usuário, mantendo a referência ao original', async () => {
    const original = {
      _id: 'orig',
      autorId: { toString: () => 'outro' },
      toObject: () => ({
        titulo: 'Lisboa',
        destino: 'Lisboa',
        duracao: 7,
        orcamento: 4500,
        estilo: 'cultural',
        etapas: [{ dia: 1, atividades: ['x'] }],
      }),
    };
    model.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(original) });
    model.create.mockResolvedValue({});

    await service.duplicar('orig', { id: 'p1', nome: 'Paulo', perfil: 'planejador' });

    expect(model.create).toHaveBeenCalledWith(
      expect.objectContaining({
        titulo: 'Lisboa (cópia)',
        autorId: 'p1',
        autorNome: 'Paulo',
        duplicadoDe: 'orig',
      }),
    );
  });
});
