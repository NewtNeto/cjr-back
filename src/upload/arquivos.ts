import { randomUUID } from 'crypto';
import { unlink } from 'fs/promises';
import { diskStorage } from 'multer';
import { basename, join } from 'path';

// implementacao das partes comuns de upload (imagens de loja e fotos de produto).
// os arquivos ficam em back/uploads/<subpasta> e o main.ts serve tudo em /uploads

const pastaUploads = join(process.cwd(), 'uploads');

// fotos e banners: tipo do arquivo -> extensao salva
export const tiposDeFoto: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

// limite de cada arquivo enviado
export const tamanhoMaximoArquivo = 5 * 1024 * 1024;

// salva na subpasta com nome aleatorio e a extensao do tipo (nunca a do nome enviado)
export function armazenarEm(
  subpasta: string,
  extensoes: Record<string, string>,
) {
  return diskStorage({
    destination: join(pastaUploads, subpasta),
    filename: (_requisicao, arquivo, callback) => {
      callback(null, `${randomUUID()}${extensoes[arquivo.mimetype]}`);
    },
  });
}

// caminho publico que vai para o banco, ex.: "/uploads/produtos/<arquivo>.png"
export function urlPublica(subpasta: string, arquivo: Express.Multer.File) {
  return `/uploads/${subpasta}/${arquivo.filename}`;
}

// apaga arquivos recem enviados (usado quando a requisicao da erro)
export async function apagarArquivos(arquivos: Express.Multer.File[]) {
  await Promise.all(
    arquivos.map((arquivo) => unlink(arquivo.path).catch(() => undefined)),
  );
}

// apaga um arquivo antigo pelo caminho publico salvo no banco (se ja nao existir, tudo bem)
export async function apagarPelaUrl(
  url: string | null | undefined,
  subpasta: string,
) {
  if (!url?.startsWith(`/uploads/${subpasta}/`)) return;
  await unlink(join(pastaUploads, subpasta, basename(url))).catch(
    () => undefined,
  );
}
