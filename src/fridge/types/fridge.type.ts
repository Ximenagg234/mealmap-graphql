import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';
import { CategoryType } from '../../categories/types/category.type.js';

@ObjectType('FridgeItem')
export class FridgeItemType {
  @Field(() => ID)
  ingredientId: string;

  @Field(() => String)
  name: string;
}

@ObjectType('SuggestedRecipe')
export class SuggestedRecipeType {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => Int)
  prepTimeMinutes: number;

  @Field(() => Float)
  calories: number;

  @Field(() => Float)
  protein: number;

  @Field(() => Float)
  carbs: number;

  @Field(() => Float)
  fat: number;

  @Field(() => CategoryType)
  category: CategoryType;
}

@ObjectType('MissingIngredient')
export class MissingIngredientType {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;
}

@ObjectType('FridgeSuggestion')
export class FridgeSuggestionType {
  @Field(() => SuggestedRecipeType)
  recipe: SuggestedRecipeType;

  @Field(() => Int)
  matchedIngredients: number;

  @Field(() => Int)
  totalIngredients: number;

  @Field(() => [MissingIngredientType])
  missingIngredients: MissingIngredientType[];

  @Field(() => Boolean)
  canPrepare: boolean;
}
