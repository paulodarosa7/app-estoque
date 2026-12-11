import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriasService {
  constructor(private readonly prisma: PrismaService) {}

  listar() {
    return this.prisma.categoria.findMany({ orderBy: { nome: 'asc' } });
  }

  async criar(nome: string) {
    if (nome.trim().length < 2) throw new BadRequestException('O nome da categoria deve ter ao menos 2 caracteres.');
    try {
      return await this.prisma.categoria.create({ data: { nome: nome.trim() } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Já existe uma categoria com esse nome.');
      }
      throw error;
    }
  }
}
