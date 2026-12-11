import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';

const movimentacaoInclude = { produto: { include: { categoria: true } } } as const;

@Injectable()
export class MovimentacoesService {
  constructor(private readonly prisma: PrismaService) {}

  listar(produtoId?: number) {
    return this.prisma.movimentacao.findMany({
      where: produtoId === undefined ? undefined : { produtoId },
      include: movimentacaoInclude,
      orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }],
    });
  }

  // Tudo dentro de uma transação: se qualquer passo falhar, nada é gravado.
  criar(dto: CreateMovimentacaoDto) {
    return this.prisma.$transaction(async (tx) => {
      const produto = await tx.produto.findUnique({ where: { id: dto.produtoId } });
      if (!produto) throw new NotFoundException(`Produto ${dto.produtoId} não encontrado.`);

      if (dto.tipo === 'SAIDA') {
        // Atualização condicional: só subtrai se o saldo for suficiente (evita saldo negativo em concorrência).
        const alterado = await tx.produto.updateMany({
          where: { id: dto.produtoId, quantidade: { gte: dto.quantidade } },
          data: { quantidade: { decrement: dto.quantidade } },
        });
        if (alterado.count === 0) {
          const saldoAtual = await tx.produto.findUnique({
            where: { id: dto.produtoId },
            select: { quantidade: true },
          });
          throw new BadRequestException(
            `Estoque insuficiente. Disponível: ${saldoAtual?.quantidade ?? produto.quantidade}, solicitado: ${dto.quantidade}`,
          );
        }
      } else {
        await tx.produto.update({
          where: { id: dto.produtoId },
          data: { quantidade: { increment: dto.quantidade } },
        });
      }

      // Criada após a atualização do saldo, então o produto retornado já vem com o estoque atualizado.
      return tx.movimentacao.create({
        data: { produtoId: dto.produtoId, tipo: dto.tipo, quantidade: dto.quantidade },
        include: movimentacaoInclude,
      });
    });
  }
}
