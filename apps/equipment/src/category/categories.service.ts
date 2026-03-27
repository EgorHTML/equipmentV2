import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ICategory } from './interfaces/category.interface';
import { Repository } from 'typeorm';
import { Category } from './category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @Inject('CATEGORY_REPOSITORY')
    private readonly categoryRepository: Repository<Category>,
  ) {}

  create(createDto: CreateCategoryDto): Promise<ICategory> {
    const category = this.categoryRepository.create(createDto);
    return this.categoryRepository.save(category);
  }

  findAll(): Promise<Category[]> {
    return this.categoryRepository.find({
      order: {
        name: 'ASC',
      },
    });
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOneBy({ id });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async update(data: UpdateCategoryDto, id: string): Promise<Category> {
    const categoryToUpdate = await this.findOne(id);
    return this.categoryRepository.save({ ...categoryToUpdate, ...data });
  }

  async remove(id: string): Promise<{ id: string; deleted: true }> {
    const category = await this.findOne(id);
    await this.categoryRepository.remove(category);

    return {
      id,
      deleted: true,
    };
  }
}
