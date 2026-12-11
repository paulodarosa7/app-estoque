import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreateProdutoDto {
  @ApiProperty({ example: 'Refrigerante 2L', minLength: 2, maxLength: 120 })
  @IsString({ message: 'O nome do produto deve ser um texto.' })
  @MinLength(2, { message: 'O nome do produto deve ter no mínimo 2 caracteres.' })
  @MaxLength(120, { message: 'O nome do produto deve ter no máximo 120 caracteres.' })
  nome!: string;

  @ApiProperty({ example: 8.5, description: 'Preço unitário, maior que zero (até 2 casas decimais).' })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'O preço deve ser um número com até 2 casas decimais.' })
  @Min(0.01, { message: 'O preço deve ser maior que zero.' })
  preco!: number;

  @ApiProperty({ example: 20, description: 'Saldo inicial em estoque, inteiro maior ou igual a zero.' })
  @Type(() => Number)
  @IsInt({ message: 'A quantidade deve ser um número inteiro.' })
  @Min(0, { message: 'A quantidade não pode ser negativa.' })
  quantidade!: number;

  @ApiProperty({ example: 1, description: 'ID de uma categoria existente.' })
  @Type(() => Number)
  @IsInt({ message: 'O ID da categoria deve ser um número inteiro.' })
  @Min(1, { message: 'O ID da categoria deve ser um número inteiro válido.' })
  categoriaId!: number;
}
