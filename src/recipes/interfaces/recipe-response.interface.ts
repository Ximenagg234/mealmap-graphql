import { Unit } from '../enums/unit.enum.js';

export interface RecipeCategoryResponse {
  id: string;
  name: string;
}

export interface RecipeSummaryResponse {
  id: string;
  name: string;
  description: string | null;
  prepTimeMinutes: number;
  servingSize: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  category: RecipeCategoryResponse;
}

export interface RecipeLineResponse {
  ingredientId: string;
  name: string;
  quantity: number;
  unit: Unit;
}

export interface RecipeDetailResponse extends RecipeSummaryResponse {
  ingredients: RecipeLineResponse[];
}
