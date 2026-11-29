import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProdutoService } from './produto.service';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { UpdateProdutoDto } from './dto/update-produto.dto';
import { opcoesUploadProduto } from './upload-produto';

@Controller('produto')
export class ProdutoController {
  constructor(private readonly produtoService: ProdutoService) {}

  @Post()
  create(@Body() createProdutoDto: CreateProdutoDto) {
    return this.produtoService.create(createProdutoDto);
  }

  @Get()
  findAll() {
    return this.produtoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.produtoService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateProdutoDto: UpdateProdutoDto) {
    return this.produtoService.update(id, updateProdutoDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.produtoService.remove(id);
  }

  @Post(':id/imagem')
  @UseInterceptors(FileInterceptor('imagem', opcoesUploadProduto))
  adicionarImagem(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() arquivo: Express.Multer.File,
    @Body('ordem') ordem?: string,
  ) {
    if (!arquivo) {
      throw new BadRequestException('Envie uma imagem.');
    }
    return this.produtoService.adicionarImagem(id, arquivo, Number(ordem) || 0);
  }

  @Delete('imagem/:imagemId')
  removerImagem(@Param('imagemId', ParseIntPipe) imagemId: number) {
    return this.produtoService.removerImagem(imagemId);
  }
}