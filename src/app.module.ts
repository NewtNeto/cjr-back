import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { ProdutoModule } from './produto/produto.module';
import { AuthModule } from './auth/auth.module';
import { CategoriaModule } from './categoria/categoria.module';
import { AvaliacoesModule } from './avaliacoes/avaliacoes.module';
import { ComentarioModule } from './comentario/comentario.module';
import { LojaModule } from './loja/loja.module';
import { ImagemProdutoModule } from './imagem-produto/imagem-produto.module';

@Module({
  imports: [UserModule, ProdutoModule, AuthModule, CategoriaModule, AvaliacoesModule, ComentarioModule, LojaModule, ImagemProdutoModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}