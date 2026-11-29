import { ArrayNotEmpty, IsArray, IsInt } from 'class-validator';

// nova ordem das fotos: ids de todas as fotos do produto, o primeiro vira a capa
export class OrdemImagensDto {
  @IsArray({ message: 'Envie a lista de ids das fotos.' })
  @ArrayNotEmpty({ message: 'Envie a lista de ids das fotos.' })
  @IsInt({ each: true, message: 'Cada id de foto deve ser um número.' })
  ids: number[];
}
