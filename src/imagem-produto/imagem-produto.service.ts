import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { apagarArquivos, apagarPelaUrl, urlPublica } from '../upload/arquivos';
import { maximoFotosPorProduto, subpastaFotos } from './upload-imagem-produto';

// campos de cada foto que voltam para o front
const camposFoto = { id: true, url: true, ordem: true } as const;

// implementacao do crud de fotos de produto.
// a ordem vai de 0 em diante sem buracos: a foto de ordem 0 e a capa
@Injectable()
export class ImagemProdutoService {
  constructor(private readonly prisma: PrismaService) {}

  // fotos do produto, da capa para as outras
  async listar(produtoId: number) {
    await this.garantirProduto(produtoId);
    return this.fotosDoProduto(produtoId);
  }

  // adiciona fotos no fim da galeria, sem passar do limite
  async adicionar(
    produtoId: number,
    usuarioId: number,
    arquivos: Express.Multer.File[],
  ) {
    try {
      if (arquivos.length === 0) {
        throw new BadRequestException(
          'Envie pelo menos uma foto no campo "imagens".',
        );
      }
      await this.garantirMembroDaLoja(produtoId, usuarioId);

      const atuais = await this.prisma.imagemProduto.count({
        where: { produtoId },
      });
      if (atuais + arquivos.length > maximoFotosPorProduto) {
        throw new BadRequestException(
          `O produto pode ter no máximo ${maximoFotosPorProduto} fotos (hoje tem ${atuais}).`,
        );
      }

      await this.prisma.imagemProduto.createMany({
        data: arquivos.map((arquivo, posicao) => ({
          produtoId,
          url: urlPublica(subpastaFotos, arquivo),
          ordem: atuais + posicao,
        })),
      });
    } catch (erro) {
      // deu erro: as fotos enviadas nao ficam soltas na pasta
      await apagarArquivos(arquivos);
      throw erro;
    }

    return this.fotosDoProduto(produtoId);
  }

  // troca o arquivo de uma foto sem mudar a posicao dela
  async trocar(
    produtoId: number,
    imagemId: number,
    usuarioId: number,
    arquivo: Express.Multer.File | undefined,
  ) {
    if (!arquivo) {
      throw new BadRequestException('Envie a nova foto no campo "imagem".');
    }

    let urlAntiga: string;
    try {
      await this.garantirMembroDaLoja(produtoId, usuarioId);
      const foto = await this.buscarFoto(produtoId, imagemId);
      urlAntiga = foto.url;

      await this.prisma.imagemProduto.update({
        where: { id: imagemId },
        data: { url: urlPublica(subpastaFotos, arquivo) },
      });
    } catch (erro) {
      await apagarArquivos([arquivo]);
      throw erro;
    }

    // so apaga a foto antiga depois que a nova ja esta salva
    await apagarPelaUrl(urlAntiga, subpastaFotos);
    return this.fotosDoProduto(produtoId);
  }

  // nova ordem: recebe os ids de todas as fotos e o primeiro vira a capa
  async reordenar(produtoId: number, usuarioId: number, ids: number[]) {
    await this.garantirMembroDaLoja(produtoId, usuarioId);

    const atuais = await this.prisma.imagemProduto.findMany({
      where: { produtoId },
      select: { id: true },
    });
    const mesmasFotos =
      ids.length === atuais.length &&
      new Set(ids).size === ids.length &&
      atuais.every((foto) => ids.includes(foto.id));

    if (!mesmasFotos) {
      throw new BadRequestException(
        'Envie os ids de todas as fotos do produto, cada um uma vez.',
      );
    }

    await this.prisma.$transaction(
      ids.map((id, ordem) =>
        this.prisma.imagemProduto.update({ where: { id }, data: { ordem } }),
      ),
    );

    return this.fotosDoProduto(produtoId);
  }

  // apaga a foto e fecha o buraco na ordem (se a capa sair, a proxima vira capa)
  async excluir(produtoId: number, imagemId: number, usuarioId: number) {
    await this.garantirMembroDaLoja(produtoId, usuarioId);
    const foto = await this.buscarFoto(produtoId, imagemId);

    await this.prisma.$transaction([
      this.prisma.imagemProduto.delete({ where: { id: imagemId } }),
      this.prisma.imagemProduto.updateMany({
        where: { produtoId, ordem: { gt: foto.ordem } },
        data: { ordem: { decrement: 1 } },
      }),
    ]);

    await apagarPelaUrl(foto.url, subpastaFotos);
    return this.fotosDoProduto(produtoId);
  }

  private fotosDoProduto(produtoId: number) {
    return this.prisma.imagemProduto.findMany({
      where: { produtoId },
      orderBy: { ordem: 'asc' },
      select: camposFoto,
    });
  }

  // o produto existe e nao foi excluido
  private async garantirProduto(produtoId: number) {
    const produto = await this.prisma.produto.findFirst({
      where: { id: produtoId, excluidoEm: null },
      select: { id: true },
    });

    if (!produto) {
      throw new NotFoundException('Produto não encontrado.');
    }
  }

  // so quem trabalha na loja do produto (dono ou vendedor) mexe nas fotos
  private async garantirMembroDaLoja(produtoId: number, usuarioId: number) {
    const produto = await this.prisma.produto.findFirst({
      where: { id: produtoId, excluidoEm: null, loja: { excluidoEm: null } },
      select: {
        loja: {
          select: { membros: { where: { usuarioId }, select: { id: true } } },
        },
      },
    });

    if (!produto) {
      throw new NotFoundException('Produto não encontrado.');
    }
    if (produto.loja.membros.length === 0) {
      throw new ForbiddenException(
        'Só quem trabalha na loja pode mexer nas fotos do produto.',
      );
    }
  }

  // a foto precisa ser deste produto
  private async buscarFoto(produtoId: number, imagemId: number) {
    const foto = await this.prisma.imagemProduto.findFirst({
      where: { id: imagemId, produtoId },
      select: { url: true, ordem: true },
    });

    if (!foto) {
      throw new NotFoundException('Foto não encontrada neste produto.');
    }

    return foto;
  }
}
