import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';
import { Category } from '../entities/category.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  async findAll() {
    const categories = await this.categoriesRepository.find();
    return categories;
  }

  async findOne(id: number) {
    const category = await this.categoriesRepository.findOne({
      where: { id },
    });
    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }
    return category;
  }

  async create(body: CreateCategoryDto) {
    try {
      const newCategory = this.categoriesRepository.create(body);
      await this.categoriesRepository.save(newCategory);
      return newCategory;
    } catch {
      throw new BadRequestException('Error creating category');
    }
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    try {
      const category = await this.findOne(id);
      const updatedCategory = this.categoriesRepository.merge(category, updateCategoryDto);
      await this.categoriesRepository.save(updatedCategory);
      return updatedCategory;
    } catch {
      throw new BadRequestException('Error updating category');
    }
  }

  async remove(id: number) {
    try {
      await this.categoriesRepository.delete(id);
      return { message: 'Category deleted' };
    } catch {
      throw new BadRequestException('Error deleting category');
    }
  }
}
