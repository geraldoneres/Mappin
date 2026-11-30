import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';

const ID = '64b7f0c2a1b2c3d4e5f60718';
const VISITANTE = '64b7f0c2a1b2c3d4e5f60719';

function queryMock(resultado: unknown) {
  const q: any = {};
  for (const m of ['select', 'lean', 'sort', 'skip', 'limit']) q[m] = jest.fn().mockReturnValue(q);
  q.exec = jest.fn().mockResolvedValue(resultado);
  return q;
}

describe('UsersService - perfil público (RF-016)', () => {
  let model: any;
  let roteiroModel: any;
  let seguidorModel: any;
  let service: UsersService;

  beforeEach(() => {
    model = { findById: jest.fn(), exists: jest.fn() };
    roteiroModel = { countDocuments: jest.fn().mockResolvedValue(0), find: jest.fn() };
    seguidorModel = { exists: jest.fn().mockResolvedValue(null) };
    service = new UsersService(model, roteiroModel, seguidorModel);
  });

  it('retorna apenas dados públicos e a contagem de roteiros publicados', async () => {
    const q = queryMock({
      _id: ID,
      nome: 'Joao',
      perfil: 'criador',
      bio: 'oi',
      fotoPerfilUrl: 'https://x.com/f.jpg',
      totalSeguidores: 3,
    });
    model.findById.mockReturnValue(q);
    roteiroModel.countDocuments.mockResolvedValue(2);

    const res: any = await service.obterPerfilPublico(ID);

    expect(res).toMatchObject({
      id: ID,
      nome: 'Joao',
      bio: 'oi',
      fotoPerfilUrl: 'https://x.com/f.jpg',
      totalSeguidores: 3,
      totalRoteirosPublicados: 2,
      ehDono: false,
      seguindo: false,
    });
    expect(res.email).toBeUndefined();
    expect(res.senhaHash).toBeUndefined();
    expect(res.preferencias).toBeUndefined();
    expect(q.select).toHaveBeenCalledWith('nome perfil bio fotoPerfilUrl totalSeguidores');
    expect(roteiroModel.countDocuments).toHaveBeenCalledWith({ autorId: ID, status: 'publicado' });
  });

  it('lança 404 quando o id é inválido, sem consultar o banco', async () => {
    await expect(service.obterPerfilPublico('abc')).rejects.toBeInstanceOf(NotFoundException);
    expect(model.findById).not.toHaveBeenCalled();
  });

  it('lança 404 quando o usuário não existe', async () => {
    model.findById.mockReturnValue(queryMock(null));
    await expect(service.obterPerfilPublico(ID)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('quando o visitante é o dono, marca ehDono e não consulta seguidores', async () => {
    model.findById.mockReturnValue(queryMock({ _id: ID, nome: 'Joao', perfil: 'criador' }));

    const res = await service.obterPerfilPublico(ID, ID);

    expect(res.ehDono).toBe(true);
    expect(res.seguindo).toBe(false);
    expect(seguidorModel.exists).not.toHaveBeenCalled();
  });

  it('informa seguindo=true quando o visitante segue o usuário', async () => {
    model.findById.mockReturnValue(queryMock({ _id: ID, nome: 'Joao', perfil: 'criador' }));
    seguidorModel.exists.mockResolvedValue({ _id: 's1' });

    const res = await service.obterPerfilPublico(ID, VISITANTE);

    expect(res.seguindo).toBe(true);
    expect(seguidorModel.exists).toHaveBeenCalledWith({ seguidorId: VISITANTE, seguidoId: ID });
  });

  it('sem visitante autenticado, não consulta seguidores', async () => {
    model.findById.mockReturnValue(queryMock({ _id: ID, nome: 'Joao', perfil: 'criador' }));

    const res = await service.obterPerfilPublico(ID);

    expect(res.seguindo).toBe(false);
    expect(seguidorModel.exists).not.toHaveBeenCalled();
  });

  it('lista só roteiros publicados do autor, mais recentes primeiro, no formato da busca', async () => {
    model.exists.mockResolvedValue({ _id: ID });
    const q = queryMock([{ _id: 'r1', titulo: 'Lisboa', autorNome: 'Joao' }]);
    roteiroModel.find.mockReturnValue(q);
    roteiroModel.countDocuments.mockResolvedValue(11);

    const res = await service.listarRoteirosPublicadosDoUsuario(ID, 2, 10);

    expect(roteiroModel.find).toHaveBeenCalledWith({ autorId: ID, status: 'publicado' });
    expect(q.select).toHaveBeenCalledWith(expect.stringContaining('autorNome'));
    expect(q.sort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(q.skip).toHaveBeenCalledWith(10);
    expect(q.limit).toHaveBeenCalledWith(10);
    expect(res).toEqual({
      total: 11,
      page: 2,
      limit: 10,
      resultados: [{ _id: 'r1', titulo: 'Lisboa', autorNome: 'Joao' }],
    });
  });

  it('lista de roteiros lança 404 quando o usuário não existe', async () => {
    model.exists.mockResolvedValue(null);
    await expect(service.listarRoteirosPublicadosDoUsuario(ID, 1, 10)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(roteiroModel.find).not.toHaveBeenCalled();
  });
});
