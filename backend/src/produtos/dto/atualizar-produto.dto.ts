import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsOptional, IsString, Min, MaxLength, MinLength } from 'class-validator';

export class AtualizarProdutoDto {
  @ApiPropertyOptional({ example: 'Refrigerante 2L', minLength: 2, maxLength: 120 })
  @IsOptional()
  @IsString({ message: 'O nome do produto deve ser um texto.' })
  @MinLength(2, { message: 'O nome do produto deve ter no mínimo 2 caracteres.' })
  @MaxLength(120, { message: 'O nome do produto deve ter no máximo 120 caracteres.' })
  nome?: string;

  @ApiPropertyOptional({ example: 8.9 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'O preço deve ser um número com até 2 casas decimais.' })
  @Min(0.01, { message: 'O preço deve ser maior que zero.' })
  preco?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'O ID da categoria deve ser um número inteiro.' })
  @Min(1, { message: 'O ID da categoria deve ser um número inteiro válido.' })
  categoriaId?: number;
}
