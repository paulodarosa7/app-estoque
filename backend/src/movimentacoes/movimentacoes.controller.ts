import { BadRequestException, Body, Controller, Get, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiBadRequestResponse, ApiCreatedResponse, ApiNotFoundResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';
import { MovimentacoesService } from './movimentacoes.service';

@ApiTags('movimentacoes')
@Controller('movimentacoes')
export class MovimentacoesController {
  constructor(private readonly movimentacoes: MovimentacoesService) {}

  @Get()
  @ApiOperation({ summary: 'Histórico de movimentações, da mais recente para a mais antiga' })
  @ApiQuery({ name: 'produtoId', required: false, type: Number, description: 'Filtra pelo produto.' })
  listar(
    @Query(
      'produtoId',
      new ParseIntPipe({
        optional: true,
        exceptionFactory: () => new BadRequestException('O ID do produto deve ser numérico.'),
      }),
    )
    produtoId?: number,
  ) {
    return this.movimentacoes.listar(produtoId);
  }

  @Post()
  @ApiOperation({ summary: 'Registra uma entrada ou saída e atualiza o estoque do produto' })
  @ApiCreatedResponse({ description: 'Movimentação criada, com o produto já atualizado.' })
  @ApiBadRequestResponse({ description: 'Dados inválidos ou estoque insuficiente.' })
  @ApiNotFoundResponse({ description: 'Produto não encontrado.' })
  criar(@Body() dto: CreateMovimentacaoDto) {
    return this.movimentacoes.criar(dto);
  }
}
