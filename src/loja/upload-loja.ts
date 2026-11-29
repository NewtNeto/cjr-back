import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { readFile } from 'fs/promises';
import {
  apagarArquivos,
  apagarPelaUrl,
  armazenarEm,
  tamanhoMaximoArquivo,
  tiposDeFoto,
  urlPublica,
} from '../upload/arquivos';

// implementacao do upload das imagens da loja (foto de perfil, logo em svg e banner)

// as imagens ficam em uploads/lojas
const subpasta = 'lojas';

// os tres campos do modal: foto de perfil, logo em svg e banner
export type CampoImagem = 'foto' | 'logo' | 'banner';
export type ArquivosLoja = Partial<Record<CampoImagem, Express.Multer.File[]>>;

// tipos aceitos em cada campo
const tipoSvg = { 'image/svg+xml': '.svg' };
const tiposPorCampo: Record<CampoImagem, Record<string, string>> = {
  foto: tiposDeFoto,
  logo: tipoSvg,
  banner: tiposDeFoto,
};

const mensagemTipo: Record<CampoImagem, string> = {
  foto: 'A foto de perfil deve ser JPG, PNG ou WEBP.',
  logo: 'A logo deve ser um arquivo SVG.',
  banner: 'O banner deve ser JPG, PNG ou WEBP.',
};

export const camposImagem = [
  { name: 'foto', maxCount: 1 },
  { name: 'logo', maxCount: 1 },
  { name: 'banner', maxCount: 1 },
];

export const opcoesUploadLoja: MulterOptions = {
  storage: armazenarEm(subpasta, { ...tiposDeFoto, ...tipoSvg }),
  limits: { fileSize: tamanhoMaximoArquivo, files: 3 },
  fileFilter: (_requisicao, arquivo, callback) => {
    const campo = arquivo.fieldname as CampoImagem;
    if (!tiposPorCampo[campo]?.[arquivo.mimetype]) {
      callback(
        new BadRequestException(mensagemTipo[campo] ?? 'Arquivo não aceito.'),
        false,
      );
      return;
    }
    callback(null, true);
  },
};

// caminho salvo no banco para o arquivo enviado em um campo (ou undefined se nao veio)
export function urlDoArquivo(arquivos: ArquivosLoja, campo: CampoImagem) {
  const arquivo = arquivos[campo]?.[0];
  return arquivo ? urlPublica(subpasta, arquivo) : undefined;
}

// apaga os arquivos recem enviados (usado quando a requisicao da erro)
export async function apagarEnviados(arquivos: ArquivosLoja) {
  await apagarArquivos(Object.values(arquivos).flat());
}

// apaga uma imagem antiga da loja pelo caminho salvo no banco
export async function apagarImagem(url?: string | null) {
  await apagarPelaUrl(url, subpasta);
}

// svg pode carregar codigo: recusa logo com script, eventos (onclick...) ou links javascript
export async function garantirSvgSeguro(arquivos: ArquivosLoja) {
  const logo = arquivos.logo?.[0];
  if (!logo) return;

  const conteudo = await readFile(logo.path, 'utf8');
  const perigoso =
    /<script|<foreignObject|<iframe|<embed|<object|\son\w+\s*=|javascript:/i;

  if (!/<svg[\s>]/i.test(conteudo) || perigoso.test(conteudo)) {
    throw new BadRequestException(
      'A logo deve ser um SVG simples, sem scripts.',
    );
  }
}
