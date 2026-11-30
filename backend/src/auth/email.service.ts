import { Injectable, Logger } from '@nestjs/common';

/**
 * RF-014: envio de e-mail transacional.
 * Em desenvolvimento o e-mail é apenas registrado no log da API.
 * Em produção esta classe passaria a usar o provedor do catálogo de serviços
 * (Amazon SES ou SMTP), sem alterar quem a utiliza.
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  async enviarRecuperacaoSenha(destinatario: string, nome: string, link: string) {
    this.logger.log(
      `[e-mail simulado] Para: ${destinatario} | Assunto: Redefinição de senha do Mappin | ` +
        `Olá, ${nome}. Para criar uma nova senha acesse: ${link} (válido por 30 minutos).`,
    );
  }
}
