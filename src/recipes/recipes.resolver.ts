import { ParseUUIDPipe } from '@nestjs/common';
import {
  Args,
  Context,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { CategoryType } from '../categories/types/category.type.js';
import { PaginationInput } from '../common/dto/pagination.input.js';
import { ValidRoles } from '../users/enums/valid-roles.enum.js';
import { CreateRecipeInput } from './dto/create-recipe.input.js';
import { RecipeFilterInput } from './dto/recipe-filter.input.js';
import { UpdateRecipeInput } from './dto/update-recipe.input.js';
import { RecipeLoaders } from './recipe-loaders.js';
import { RecipesService } from './recipes.service.js';
import { RecipeIngredientType } from './types/recipe-ingredient.type.js';
import { RecipeType } from './types/recipe.type.js';

type RecipeParent = RecipeType & { category?: CategoryType };

@Resolver(() => RecipeType)
export class RecipesResolver {
  constructor(
    private readonly recipesService: RecipesService,
    private readonly loaders: RecipeLoaders,
  ) {}

  @Query(() => [RecipeType], { name: 'recipes' })
  @Auth()
  recipes(
    @Args('filterInput', { nullable: true }) filter?: RecipeFilterInput,
    @Args('paginationInput', { nullable: true }) pagination?: PaginationInput,
  ): Promise<RecipeType[]> {
    return this.recipesService.findAll(
      filter ?? {},
      pagination ?? new PaginationInput(),
    );
  }

  @Query(() => RecipeType, { name: 'recipe' })
  @Auth()
  recipe(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<RecipeType> {
    return this.recipesService.findOne(id);
  }

  @Mutation(() => RecipeType, { name: 'createRecipe' })
  @Auth(ValidRoles.SUPERADMIN)
  createRecipe(
    @Args('createRecipeInput') input: CreateRecipeInput,
  ): Promise<RecipeType> {
    return this.recipesService.create(input);
  }

  @Mutation(() => RecipeType, { name: 'updateRecipe' })
  @Auth(ValidRoles.SUPERADMIN)
  updateRecipe(
    @Args('updateRecipeInput') { id, ...changes }: UpdateRecipeInput,
  ): Promise<RecipeType> {
    return this.recipesService.update(id, changes);
  }

  @Mutation(() => Boolean, { name: 'removeRecipe' })
  @Auth(ValidRoles.SUPERADMIN)
  async removeRecipe(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<boolean> {
    await this.recipesService.remove(id);
    return true;
  }

  @ResolveField(() => CategoryType, { name: 'category' })
  category(
    @Parent() recipe: RecipeParent,
    @Context('req') request: object,
  ): CategoryType | Promise<CategoryType> {
    // Las consultas del catálogo ya la traen; las recetas de un plan no
    return recipe.category ?? this.loaders.of(request).category.load(recipe.id);
  }

  @ResolveField(() => [RecipeIngredientType], { name: 'ingredients' })
  ingredients(
    @Parent() recipe: RecipeType,
    @Context('req') request: object,
  ): Promise<RecipeIngredientType[]> {
    return this.loaders.of(request).ingredients.load(recipe.id);
  }
}
