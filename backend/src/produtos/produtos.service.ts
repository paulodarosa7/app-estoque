import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AtualizarProdutoDto } from './dto/atualizar-produto.dto';
import { CreateProdutoDto } from './dto/create-produto.dto';

const produtoInclude = { categoria: true } as const;

@Injectable()
export class ProdutosService {
  constructor(private readonly prisma: PrismaService) {}

  listar() {
    return this.prisma.produto.findMany({ include: produtoInclude, orderBy: { nome: 'asc' } });
  }

  async buscar(id: number) {
    const produto = await this.prisma.produto.findUnique({ where: { id }, include: produtoInclude });
    if (!produto) throw new NotFoundException(`Produto ${id} não encontrado.`);
    return produto;
  }

  async criar(dto: CreateProdutoDto) {
    try {
      return await this.prisma.produto.create({
        data: {
          nome: dto.nome.trim(),
          preco: dto.preco,
          quantidade: dto.quantidade,
          categoriaId: dto.categoriaId,
        },
        include: produtoInclude,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new NotFoundException(`Categoria ${dto.categoriaId} não encontrada.`);
      }
      throw error;
    }
  }

  async atualizar(id: number, dto: AtualizarProdutoDto) {
    try {
      return await this.prisma.produto.update({
        where: { id },
        data: { ...dto, nome: dto.nome?.trim() },
        include: produtoInclude,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') throw new NotFoundException(`Produto ${id} não encontrado.`);
        if (error.code === 'P2003') throw new NotFoundException(`Categoria ${dto.categoriaId} não encontrada.`);
      }
      throw error;
    }
  }

  async excluir(id: number) {
    const produto = await this.prisma.produto.findUnique({
      where: { id },
      include: { _count: { select: { movimentacoes: true } } },
    });
    if (!produto) throw new NotFoundException(`Produto ${id} não encontrado.`);
    if (produto._count.movimentacoes > 0) {
      throw new ConflictException('Este produto tem movimentações registradas e não pode ser excluído.');
    }
    await this.prisma.produto.delete({ where: { id } });
    return { id, removido: true };
  }
}
