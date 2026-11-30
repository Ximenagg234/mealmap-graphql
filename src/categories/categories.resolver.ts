import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { PaginationInput } from '../common/dto/pagination.input.js';
import { Role } from '../users/enums/role.enum.js';
import { CategoriesService } from './categories.service.js';
import { CreateCategoryInput } from './dto/create-category.input.js';
import { UpdateCategoryInput } from './dto/update-category.input.js';
import { CategoryType } from './types/category.type.js';

@Resolver(() => CategoryType)
export class CategoriesResolver {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Query(() => [CategoryType], { name: 'categories' })
  @Auth()
  categories(
    @Args('paginationInput', { nullable: true }) pagination?: PaginationInput,
  ): Promise<CategoryType[]> {
    return this.categoriesService.findAll(pagination ?? new PaginationInput());
  }

  @Query(() => CategoryType, { name: 'category' })
  @Auth()
  category(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<CategoryType> {
    return this.categoriesService.findOne(id);
  }

  @Mutation(() => CategoryType, { name: 'createCategory' })
  @Auth(Role.SUPERADMIN)
  createCategory(
    @Args('createCategoryInput') input: CreateCategoryInput,
  ): Promise<CategoryType> {
    return this.categoriesService.create(input);
  }

  @Mutation(() => CategoryType, { name: 'updateCategory' })
  @Auth(Role.SUPERADMIN)
  updateCategory(
    @Args('updateCategoryInput') { id, ...changes }: UpdateCategoryInput,
  ): Promise<CategoryType> {
    return this.categoriesService.update(id, changes);
  }

  @Mutation(() => Boolean, { name: 'removeCategory' })
  @Auth(Role.SUPERADMIN)
  async removeCategory(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<boolean> {
    await this.categoriesService.remove(id);
    return true;
  }
}
