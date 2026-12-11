import { ApiProperty } from '@nestjs/swagger';
import { TipoMovimentacao } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, Min } from 'class-validator';

export class CreateMovimentacaoDto {
  @ApiProperty({ example: 1, description: 'ID de um produto existente.' })
  @Type(() => Number)
  @IsInt({ message: 'O ID do produto deve ser um número inteiro.' })
  produtoId!: number;

  @ApiProperty({ enum: TipoMovimentacao, example: TipoMovimentacao.ENTRADA })
  @IsEnum(TipoMovimentacao, { message: 'O tipo deve ser ENTRADA ou SAIDA.' })
  tipo!: TipoMovimentacao;

  @ApiProperty({ example: 5, description: 'Quantidade inteira maior que zero.' })
  @Type(() => Number)
  @IsInt({ message: 'A quantidade deve ser um número inteiro.' })
  @Min(1, { message: 'A quantidade deve ser maior que zero.' })
  quantidade!: number;
}
