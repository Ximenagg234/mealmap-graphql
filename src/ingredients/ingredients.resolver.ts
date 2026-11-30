import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { PaginationInput } from '../common/dto/pagination.input.js';
import { ValidRoles } from '../users/enums/valid-roles.enum.js';
import { CreateIngredientInput } from './dto/create-ingredient.input.js';
import { IngredientFilterInput } from './dto/ingredient-filter.input.js';
import { UpdateIngredientInput } from './dto/update-ingredient.input.js';
import { IngredientsService } from './ingredients.service.js';
import { IngredientType } from './types/ingredient.type.js';

@Resolver(() => IngredientType)
export class IngredientsResolver {
  constructor(private readonly ingredientsService: IngredientsService) {}

  @Query(() => [IngredientType], { name: 'ingredients' })
  @Auth()
  ingredients(
    @Args('filterInput', { nullable: true }) filter?: IngredientFilterInput,
    @Args('paginationInput', { nullable: true }) pagination?: PaginationInput,
  ): Promise<IngredientType[]> {
    return this.ingredientsService.findAll(
      filter?.search,
      pagination ?? new PaginationInput(),
    );
  }

  @Query(() => IngredientType, { name: 'ingredient' })
  @Auth()
  ingredient(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<IngredientType> {
    return this.ingredientsService.findOne(id);
  }

  @Mutation(() => IngredientType, { name: 'createIngredient' })
  @Auth(ValidRoles.SUPERADMIN)
  createIngredient(
    @Args('createIngredientInput') input: CreateIngredientInput,
  ): Promise<IngredientType> {
    return this.ingredientsService.create(input);
  }

  @Mutation(() => IngredientType, { name: 'updateIngredient' })
  @Auth(ValidRoles.SUPERADMIN)
  updateIngredient(
    @Args('updateIngredientInput') { id, ...changes }: UpdateIngredientInput,
  ): Promise<IngredientType> {
    return this.ingredientsService.update(id, changes);
  }

  @Mutation(() => Boolean, { name: 'removeIngredient' })
  @Auth(ValidRoles.SUPERADMIN)
  async removeIngredient(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<boolean> {
    await this.ingredientsService.remove(id);
    return true;
  }
}
