import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { Autenticado } from '../common/auth';

const UPLOAD_DIR = 'uploads';
const TIPOS = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

@ApiTags('Mídia')
@Controller('media')
export class MediaController {
  constructor(private readonly config: ConfigService) {}

  @Post('upload')
  @Autenticado('criador', 'planejador')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_req, file, cb) =>
        TIPOS.has(file.mimetype)
          ? cb(null, true)
          : cb(new BadRequestException('Apenas imagens JPEG, PNG ou WebP são aceitas.'), false),
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          mkdirSync(UPLOAD_DIR, { recursive: true });
          cb(null, UPLOAD_DIR);
        },
        filename: (_req, file, cb) => cb(null, `${randomUUID()}${TIPOS.get(file.mimetype) ?? extname(file.originalname)}`),
      }),
    }),
  )
  upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Envie um arquivo no campo "file".');
    const baseUrl = this.config.get<string>('PUBLIC_URL', 'http://localhost:3000');
    return {
      url: `${baseUrl}/uploads/${file.filename}`,
      mediaId: file.filename,
      tamanho: file.size,
    };
  }
}
