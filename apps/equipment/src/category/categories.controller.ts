/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import type { TenantRequest } from 'src/tenant/tenant.interfaces';

@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Получить список категорий' })
  async findAll() {
    return this.categoriesService.findAll();
  }

  @Get('search-path')
  @ApiOperation({ summary: 'Показать текущий tenant search_path' })
  async searchPath(@Req() req: TenantRequest) {
    const rows = await req.tenantEm!.query('SHOW search_path');
    return rows[0];
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить категорию по id' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoriesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Создать категорию' })
  async create(@Body() data: CreateCategoryDto) {
    return this.categoriesService.create(data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить категорию' })
  async update(
    @Body() data: UpdateCategoryDto,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.categoriesService.update(data, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить категорию' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoriesService.remove(id);
  }
}
