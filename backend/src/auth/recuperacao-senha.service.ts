import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { createHash, randomBytes } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { TokenRecuperacao } from './token-recuperacao.schema';
import { UsersService } from '../users/users.service';
import { EmailService } from './email.service';

const VALIDADE_MS = 30 * 60 * 1000; // 30 minutos
const BCRYPT_ROUNDS = 10;
export const MENSAGEM_ESQUECI_SENHA =
  'Se o e-mail estiver cadastrado, você receberá as instruções para redefinir a senha.';

/** SHA-256 basta aqui: o token tem 256 bits aleatórios, então não é vulnerável a dicionário. */
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class RecuperacaoSenhaService {
  constructor(
    @InjectModel(TokenRecuperacao.name) private readonly model: Model<TokenRecuperacao>,
    private readonly users: UsersService,
    private readonly email: EmailService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Gera o token e "envia" o e-mail. A resposta é a mesma exista o e-mail ou não,
   * para não revelar quais e-mails estão cadastrados (enumeração de usuários).
   */
  async solicitar(email: string): Promise<{ message: string; tokenDev?: string }> {
    const resposta: { message: string; tokenDev?: string } = { message: MENSAGEM_ESQUECI_SENHA };
    const user = await this.users.buscarPorEmail(email);
    if (!user) return resposta;

    // Um pedido novo invalida os anteriores: só o último link funciona
    await this.model.deleteMany({ usuarioId: user.id });

    const token = randomBytes(32).toString('hex');
    await this.model.create({
      usuarioId: user.id,
      tokenHash: hashToken(token),
      expiraEm: new Date(Date.now() + VALIDADE_MS),
    });

    const base = this.config.get<string>('FRONTEND_URL', 'http://localhost:3001');
    await this.email.enviarRecuperacaoSenha(user.email, user.nome, `${base}/redefinir-senha?token=${token}`);

    // Apenas para testes locais (smoke test). Nunca habilitar em produção.
    if (
      this.config.get<string>('RECUPERACAO_RETORNAR_TOKEN') === 'true' &&
      this.config.get<string>('NODE_ENV') !== 'production'
    ) {
      resposta.tokenDev = token;
    }
    return resposta;
  }

  /** Troca a senha se o token existir, não tiver expirado e ainda não tiver sido usado. */
  async redefinir(token: string, novaSenha: string) {
    // Operação atômica: marca como usado e valida ao mesmo tempo (uso único mesmo com requisições simultâneas)
    const registro = await this.model
      .findOneAndUpdate(
        { tokenHash: hashToken(token), usado: false, expiraEm: { $gt: new Date() } },
        { $set: { usado: true } },
        { new: true },
      )
      .exec();
    if (!registro) throw new BadRequestException('Token inválido ou expirado.');

    const senhaHash = await bcrypt.hash(novaSenha, BCRYPT_ROUNDS);
    await this.users.atualizarSenha(registro.usuarioId.toString(), senhaHash);
    return { message: 'Senha redefinida com sucesso. Faça login com a nova senha.' };
  }
}
