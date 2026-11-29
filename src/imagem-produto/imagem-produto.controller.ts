import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { AuthGuard, type RequisicaoAutenticada } from '../auth/auth.guard';
import { OrdemImagensDto } from './dto/ordem-imagens.dto';
import { ImagemProdutoService } from './imagem-produto.service';
import {
  maximoFotosPorProduto,
  opcoesUploadFotos,
} from './upload-imagem-produto';

// rotas das fotos de um produto: ver e publico, o resto so para quem trabalha na loja.
// enviar e trocar recebem FormData ("imagens" com ate 4 fotos, "imagem" com uma)
@Controller('produto/:produtoId/imagens')
export class ImagemProdutoController {
  constructor(private readonly imagemProdutoService: ImagemProdutoService) {}

  @Get()
  listar(@Param('produtoId', ParseIntPipe) produtoId: number) {
    return this.imagemProdutoService.listar(produtoId);
  }

  @Post()
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FilesInterceptor('imagens', maximoFotosPorProduto, opcoesUploadFotos),
  )
  adicionar(
    @Param('produtoId', ParseIntPipe) produtoId: number,
    @Req() requisicao: RequisicaoAutenticada,
    @UploadedFiles() arquivos: Express.Multer.File[] = [],
  ) {
    return this.imagemProdutoService.adicionar(
      produtoId,
      requisicao.usuario.sub,
      arquivos,
    );
  }

  // precisa vir antes de ":imagemId", senao "ordem" seria lido como id
  @Patch('ordem')
  @UseGuards(AuthGuard)
  reordenar(
    @Param('produtoId', ParseIntPipe) produtoId: number,
    @Req() requisicao: RequisicaoAutenticada,
    @Body() dados: OrdemImagensDto,
  ) {
    return this.imagemProdutoService.reordenar(
      produtoId,
      requisicao.usuario.sub,
      dados.ids,
    );
  }

  @Patch(':imagemId')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('imagem', opcoesUploadFotos))
  trocar(
    @Param('produtoId', ParseIntPipe) produtoId: number,
    @Param('imagemId', ParseIntPipe) imagemId: number,
    @Req() requisicao: RequisicaoAutenticada,
    @UploadedFile() arquivo: Express.Multer.File | undefined,
  ) {
    return this.imagemProdutoService.trocar(
      produtoId,
      imagemId,
      requisicao.usuario.sub,
      arquivo,
    );
  }

  @Delete(':imagemId')
  @UseGuards(AuthGuard)
  excluir(
    @Param('produtoId', ParseIntPipe) produtoId: number,
    @Param('imagemId', ParseIntPipe) imagemId: number,
    @Req() requisicao: RequisicaoAutenticada,
  ) {
    return this.imagemProdutoService.excluir(
      produtoId,
      imagemId,
      requisicao.usuario.sub,
    );
  }
}
