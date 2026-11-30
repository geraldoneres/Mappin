import { http, setToken, setAoExpirarSessao, ApiError } from '../src/api/client';

const resposta = (status: number, corpo: unknown) =>
  ({ ok: status < 400, status, text: async () => JSON.stringify(corpo) }) as Response;

beforeEach(() => {
  global.fetch = jest.fn();
  setToken(null);
  setAoExpirarSessao(null);
});

it('envia o token JWT no cabeçalho Authorization', async () => {
  (fetch as jest.Mock).mockResolvedValue(resposta(200, []));
  setToken('abc');
  await http.get('/roteiros', { page: 1 });
  const [url, opcoes] = (fetch as jest.Mock).mock.calls[0];
  expect(url).toContain('/roteiros?page=1');
  expect(opcoes.headers.Authorization).toBe('Bearer abc');
});

it('encerra a sessão quando a API responde 401', async () => {
  const aoExpirar = jest.fn();
  setAoExpirarSessao(aoExpirar);
  setToken('expirado');
  (fetch as jest.Mock).mockResolvedValue(resposta(401, { message: 'Unauthorized' }));
  await expect(http.get('/users/me')).rejects.toBeInstanceOf(ApiError);
  expect(aoExpirar).toHaveBeenCalled();
});

it('sem conexão, mostra mensagem amigável', async () => {
  (fetch as jest.Mock).mockRejectedValue(new TypeError('Network request failed'));
  await expect(http.get('/roteiros')).rejects.toThrow('Não foi possível conectar ao servidor');
});

it('transforma a lista de erros de validação da API em texto', async () => {
  (fetch as jest.Mock).mockResolvedValue(resposta(400, { message: ['email inválido', 'senha curta'] }));
  await expect(http.post('/users/register', {})).rejects.toThrow('email inválido\nsenha curta');
});