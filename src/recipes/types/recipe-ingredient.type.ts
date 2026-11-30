import { Field, Float, ObjectType } from '@nestjs/graphql';
import { IngredientType } from '../../ingredients/types/ingredient.type.js';
import { Unit } from '../enums/unit.enum.js';
import './unit.type.js';

@ObjectType('RecipeIngredient')
export class RecipeIngredientType {
  @Field(() => IngredientType)
  ingredient: IngredientType;

  @Field(() => Float, { description: 'Cantidad para la receta completa' })
  quantity: number;

  @Field(() => Unit)
  unit: Unit;
}
