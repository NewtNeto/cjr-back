import { Injectable, NotFoundException } from '@nestjs/common';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { PrismaService } from '../database/prisma.service';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { UpdateProdutoDto } from './dto/update-produto.dto';

const includeProduto = {
  categoria: true,
  loja: true,
  imagens: {
    orderBy: { ordem: 'asc' as const },
  },
};

@Injectable()
export class ProdutoService {
  constructor(private prisma: PrismaService) {}

  async create(createProdutoDto: CreateProdutoDto) {
    return this.prisma.produto.create({
      data: createProdutoDto,
      include: includeProduto,
    });
  }

  async findAll() {
    return this.prisma.produto.findMany({
      where: { excluidoEm: null },
      orderBy: { criadoEm: 'desc' },
      include: includeProduto,
    });
  }

  async findOne(id: number) {
    const produto = await this.prisma.produto.findUnique({
      where: { id },
      include: {
        ...includeProduto,
        avaliacoes: { select: { nota: true } },
      },
    });

    if (!produto || produto.excluidoEm) {
      throw new NotFoundException(`Produto com ID ${id} não encontrado.`);
    }

    return produto;
  }

  async update(id: number, updateProdutoDto: UpdateProdutoDto) {
    await this.findOne(id);

    return this.prisma.produto.update({
      where: { id },
      data: updateProdutoDto,
      include: includeProduto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.produto.update({
      where: { id },
      data: { excluidoEm: new Date(), status: 'INATIVO' },
    });

    return { mensagem: 'Produto excluído com sucesso.' };
  }

  async adicionarImagem(produtoId: number, arquivo: Express.Multer.File, ordem: number) {
    await this.findOne(produtoId);

    return this.prisma.imagemProduto.create({
      data: {
        produtoId,
        url: `/uploads/produtos/${arquivo.filename}`,
        ordem,
      },
    });
  }

  async removerImagem(imagemId: number) {
    const imagem = await this.prisma.imagemProduto.findUnique({
      where: { id: imagemId },
    });

    if (!imagem) {
      throw new NotFoundException('Imagem não encontrada.');
    }

    await this.prisma.imagemProduto.delete({ where: { id: imagemId } });
    await unlink(join(process.cwd(), imagem.url)).catch(() => undefined);

    return { mensagem: 'Imagem removida com sucesso.' };
  }
}