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
} from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNotFoundResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AtualizarProdutoDto } from './dto/atualizar-produto.dto';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { ProdutosService } from './produtos.service';

const idInvalido = () => new BadRequestException('O ID informado deve ser numérico.');

@ApiTags('produtos')
@Controller('produtos')
export class ProdutosController {
  constructor(private readonly produtos: ProdutosService) {}

  @Get()
  @ApiOperation({ summary: 'Lista os produtos em ordem de nome, com a categoria' })
  listar() {
    return this.produtos.listar();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulta um produto pelo ID' })
  @ApiNotFoundResponse({ description: 'Produto não encontrado.' })
  @ApiBadRequestResponse({ description: 'ID não numérico.' })
  buscar(@Param('id', new ParseIntPipe({ exceptionFactory: idInvalido })) id: number) {
    return this.produtos.buscar(id);
  }

  @Post()
  @ApiOperation({ summary: 'Cadastra um produto' })
  @ApiCreatedResponse({ description: 'Produto criado, já com a categoria.' })
  @ApiBadRequestResponse({ description: 'Dados inválidos.' })
  @ApiNotFoundResponse({ description: 'Categoria não encontrada.' })
  criar(@Body() dto: CreateProdutoDto) {
    return this.produtos.criar(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza nome, preço e/ou categoria (nunca o estoque)' })
  @ApiNotFoundResponse({ description: 'Produto ou categoria não encontrada.' })
  @ApiBadRequestResponse({ description: 'Dados inválidos ou ID não numérico.' })
  atualizar(
    @Param('id', new ParseIntPipe({ exceptionFactory: idInvalido })) id: number,
    @Body() dto: AtualizarProdutoDto,
  ) {
    return this.produtos.atualizar(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove um produto que não possui movimentações' })
  @ApiNotFoundResponse({ description: 'Produto não encontrado.' })
  @ApiBadRequestResponse({ description: 'ID não numérico.' })
  @ApiConflictResponse({ description: 'Produto possui movimentações registradas.' })
  excluir(@Param('id', new ParseIntPipe({ exceptionFactory: idInvalido })) id: number) {
    return this.produtos.excluir(id);
  }
}
