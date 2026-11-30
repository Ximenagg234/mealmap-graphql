import {
  Field,
  Float,
  ID,
  Int,
  ObjectType,
  registerEnumType,
} from '@nestjs/graphql';
import { RecipeType } from '../../recipes/types/recipe.type.js';
import { UserType } from '../../users/types/user.type.js';
import { MealType } from '../enums/meal-type.enum.js';

registerEnumType(MealType, { name: 'MealType' });

@ObjectType('MacroTotals')
export class MacroTotalsType {
  @Field(() => Float)
  calories: number;

  @Field(() => Float)
  protein: number;

  @Field(() => Float)
  carbs: number;

  @Field(() => Float)
  fat: number;
}

@ObjectType('Meal')
export class MealView {
  @Field(() => ID, {
    description: 'Se usa para cambiar la receta de esta comida',
  })
  id: string;

  @Field(() => MealType)
  mealType: MealType;

  @Field(() => RecipeType)
  recipe: RecipeType;
}

@ObjectType('PlanDay')
export class PlanDayView {
  @Field(() => Int, { description: '1 = lunes, 7 = domingo' })
  dayOfWeek: number;

  @Field(() => [MealView])
  meals: MealView[];

  @Field(() => MacroTotalsType)
  totals: MacroTotalsType;
}

@ObjectType('MealPlan')
export class MealPlanView {
  @Field(() => ID)
  id: string;

  @Field(() => String, { description: 'Lunes de la semana (YYYY-MM-DD)' })
  weekStartDate: string;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => UserType)
  owner: UserType;

  @Field(() => [PlanDayView])
  days: PlanDayView[];
}
