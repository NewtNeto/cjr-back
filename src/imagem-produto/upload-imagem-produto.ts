import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import {
  armazenarEm,
  tamanhoMaximoArquivo,
  tiposDeFoto,
} from '../upload/arquivos';

// implementacao do upload das fotos de produto

// as fotos ficam em uploads/produtos
export const subpastaFotos = 'produtos';

// no figma o produto tem uma foto grande (a capa) e tres pequenas
export const maximoFotosPorProduto = 4;

export const opcoesUploadFotos: MulterOptions = {
  storage: armazenarEm(subpastaFotos, tiposDeFoto),
  limits: { fileSize: tamanhoMaximoArquivo, files: maximoFotosPorProduto },
  fileFilter: (_requisicao, arquivo, callback) => {
    if (!tiposDeFoto[arquivo.mimetype]) {
      callback(
        new BadRequestException(
          'As fotos do produto devem ser JPG, PNG ou WEBP.',
        ),
        false,
      );
      return;
    }
    callback(null, true);
  },
};
