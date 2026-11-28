# Fotos de produto

CRUD das fotos de um produto. Código em `src/imagem-produto/`. O upload usa as funções
compartilhadas de `src/upload/arquivos.ts`, as mesmas das imagens de loja.

## Rotas

| Rota | Login | O que faz |
| --- | --- | --- |
| `GET /produto/:produtoId/imagens` | não | Lista as fotos, da capa para as outras |
| `POST /produto/:produtoId/imagens` | membro da loja | Adiciona fotos no fim da galeria |
| `PATCH /produto/:produtoId/imagens/ordem` | membro da loja | Muda a ordem (o primeiro id vira a capa) |
| `PATCH /produto/:produtoId/imagens/:imagemId` | membro da loja | Troca o arquivo de uma foto, mantendo a posição |
| `DELETE /produto/:produtoId/imagens/:imagemId` | membro da loja | Apaga a foto |

Todas devolvem a lista de fotos já atualizada: `[{ id, url, ordem }]`.

## Como enviar

- Adicionar: `FormData` com até 4 arquivos no campo `imagens`.
- Trocar: `FormData` com um arquivo no campo `imagem`.
- Ordem: JSON `{ "ids": [3, 1, 2] }` com os ids de **todas** as fotos do produto.

## Regras

- No máximo 4 fotos por produto (no Figma: uma foto grande, que é a capa, e três pequenas).
- JPG, PNG ou WEBP, até 5 MB cada. Os arquivos ficam em `uploads/produtos/`.
- Só quem trabalha na loja do produto (dono ou vendedor) envia, troca, reordena ou apaga.
- A ordem vai de 0 em diante sem buracos: a foto de ordem 0 é a capa. Ao apagar uma foto, as
  seguintes sobem uma posição.
- O arquivo físico é apagado junto com a foto (e a foto antiga, quando é trocada).
  Se a requisição der erro, os arquivos enviados nela também são apagados.
