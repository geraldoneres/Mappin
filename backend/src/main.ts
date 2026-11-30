import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { join } from 'path';
import { AppModule } from './app.module';

const DESCRICAO = `API REST da plataforma de roteiros de viagem compartilhados.

**Como testar as rotas protegidas**
1. Em **Autenticação**, execute \`POST /users/register\` (perfil \`criador\` ou \`planejador\`) ou \`POST /auth/login\`.
2. Copie o valor de \`token\` da resposta.
3. Clique em **Authorize** (cadeado, no topo), cole o token e confirme. Ele fica salvo entre recarregamentos.

Perfis: \`criador\` cria roteiros; \`planejador\` duplica, avalia e favorita; \`moderador\` analisa denúncias
(criado com \`npm run seed:moderador\`, não pelo cadastro).`;

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api/v1');
  app.enableCors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:3001' });
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads' });

  const config = new DocumentBuilder()
    .setTitle('Mappin API')
    .setDescription(DESCRICAO)
    .setVersion('1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config), {
    customSiteTitle: 'Mappin API - Documentação',
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'none',
      tagsSorter: 'alpha',
      displayRequestDuration: true,
      tryItOutEnabled: true,
    },
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
