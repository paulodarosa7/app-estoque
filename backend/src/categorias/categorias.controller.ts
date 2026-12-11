import { Body, Controller, Get, Post } from '@nestjs/common';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { CategoriasService } from './categorias.service';

class CriarCategoriaDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  nome!: string;
}

@Controller('categorias')
export class CategoriasController {
  constructor(private readonly categorias: CategoriasService) {}

  @Get()
  listar() {
    return this.categorias.listar();
  }

  @Post()
  criar(@Body() dto: CriarCategoriaDto) {
    return this.categorias.criar(dto.nome);
  }
}
