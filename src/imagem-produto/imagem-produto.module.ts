import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ImagemProdutoController } from './imagem-produto.controller';
import { ImagemProdutoService } from './imagem-produto.service';

// o AuthModule libera o AuthGuard nas rotas que pedem login
@Module({
  imports: [AuthModule],
  controllers: [ImagemProdutoController],
  providers: [ImagemProdutoService],
})
export class ImagemProdutoModule {}
