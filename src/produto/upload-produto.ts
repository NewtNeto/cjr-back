import { BadRequestException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, join } from 'path';

const PASTA = join(process.cwd(), 'uploads', 'produtos');

const TIPOS_ACEITOS = ['image/png', 'image/jpeg', 'image/webp'];

export const opcoesUploadProduto = {
  storage: diskStorage({
    destination: (_req, _arquivo, cb) => {
      mkdirSync(PASTA, { recursive: true });
      cb(null, PASTA);
    },
    filename: (_req, arquivo, cb) => {
      const nome = randomBytes(16).toString('hex');
      cb(null, `${nome}${extname(arquivo.originalname).toLowerCase()}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (
    _req: unknown,
    arquivo: { mimetype: string },
    cb: (erro: Error | null, aceitar: boolean) => void,
  ) => {
    if (!TIPOS_ACEITOS.includes(arquivo.mimetype)) {
      cb(new BadRequestException('Envie imagens PNG, JPG ou WEBP.'), false);
      return;
    }
    cb(null, true);
  },
};