import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import DataLoader from 'dataloader';
import { In, Repository } from 'typeorm';
import { Category } from '../categories/entities/category.entity.js';
import { RecipeIngredient } from './entities/recipe-ingredient.entity.js';
import { Recipe } from './entities/recipe.entity.js';

export interface Loaders {
  category: DataLoader<string, Category>;
  ingredients: DataLoader<string, RecipeIngredient[]>;
}

// Agrupa las relaciones pedidas para varias recetas en una sola consulta (evita el N+1)
@Injectable()
export class RecipeLoaders {
  // Los cargadores viven lo mismo que la petición, así no se comparten datos entre usuarios
  private readonly byRequest = new WeakMap<object, Loaders>();

  constructor(
    @InjectRepository(Recipe) private readonly recipes: Repository<Recipe>,
    @InjectRepository(RecipeIngredient)
    private readonly recipeIngredients: Repository<RecipeIngredient>,
  ) {}

  of(request: object): Loaders {
    let loaders = this.byRequest.get(request);
    if (!loaders) {
      loaders = {
        category: new DataLoader((ids) => this.categoriesOfRecipes(ids)),
        ingredients: new DataLoader((ids) => this.ingredientsOfRecipes(ids)),
      };
      this.byRequest.set(request, loaders);
    }
    return loaders;
  }

  private async categoriesOfRecipes(
    recipeIds: readonly string[],
  ): Promise<Category[]> {
    const recipes = await this.recipes.find({
      where: { id: In([...recipeIds]) },
      relations: { category: true },
    });
    const byRecipe = new Map(
      recipes.map((recipe) => [recipe.id, recipe.category]),
    );
    return recipeIds.map((id) => byRecipe.get(id) as Category);
  }

  private async ingredientsOfRecipes(
    recipeIds: readonly string[],
  ): Promise<RecipeIngredient[][]> {
    const lines = await this.recipeIngredients.find({
      where: { recipeId: In([...recipeIds]) },
      relations: { ingredient: true },
      order: { ingredient: { name: 'ASC' } },
    });
    return recipeIds.map((id) => lines.filter((line) => line.recipeId === id));
  }
}
