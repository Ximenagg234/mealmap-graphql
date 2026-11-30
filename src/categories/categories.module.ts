import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Recipe } from '../recipes/entities/recipe.entity.js';
import { CategoriesService } from './categories.service.js';
import { Category } from './entities/category.entity.js';
import { CategoriesResolver } from './categories.resolver.js';

@Module({
  imports: [TypeOrmModule.forFeature([Category, Recipe])],
  providers: [CategoriesService, CategoriesResolver],
  exports: [TypeOrmModule, CategoriesService],
})
export class CategoriesModule {}
