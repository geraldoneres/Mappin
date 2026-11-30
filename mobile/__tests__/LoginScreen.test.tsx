import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react-native';
import { LoginScreen } from '../src/screens/AuthScreens';

const mockLogin = jest.fn();
jest.mock('../src/auth/AuthContext', () => ({ useAuth: () => ({ login: mockLogin }) }));

const nav = { navigate: jest.fn() } as any;
const abrirTela = () => render(<LoginScreen navigation={nav} route={{} as any} />);

beforeEach(() => jest.clearAllMocks());

it('envia e-mail (sem espaços) e senha ao tocar em Entrar', async () => {
  mockLogin.mockResolvedValue(undefined);
  await abrirTela();
  await fireEvent.changeText(screen.getByLabelText('E-mail'), ' diego@mappin.com ');
  await fireEvent.changeText(screen.getByLabelText('Senha'), '12345678');
  await fireEvent.press(screen.getByText('Entrar'));
  expect(mockLogin).toHaveBeenCalledWith('diego@mappin.com', '12345678');
});

it('mostra a mensagem de erro devolvida pela API', async () => {
  mockLogin.mockRejectedValue(new Error('E-mail ou senha inválidos.'));
  await abrirTela();
  await fireEvent.changeText(screen.getByLabelText('E-mail'), 'x@x.com');
  await fireEvent.changeText(screen.getByLabelText('Senha'), 'errada123');
  await fireEvent.press(screen.getByText('Entrar'));
  expect(await screen.findByText('E-mail ou senha inválidos.')).toBeTruthy();
});

it('leva para a tela de recuperar senha', async () => {
  await abrirTela();
  await fireEvent.press(screen.getByText('Esqueci minha senha'));
  expect(nav.navigate).toHaveBeenCalledWith('EsqueciSenha');
});