import { Field, Float, ID, InputType } from '@nestjs/graphql';
import { IsEnum, IsNumber, IsPositive, IsUUID, Max } from 'class-validator';
import { Unit } from '../enums/unit.enum.js';
import '../types/unit.type.js';

// Una línea de ingrediente de la receta; la cantidad es para la receta completa
@InputType('RecipeIngredientInput')
export class RecipeIngredientInput {
  @IsUUID()
  @Field(() => ID)
  ingredientId: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(99999)
  @Field(() => Float)
  quantity: number;

  @IsEnum(Unit)
  @Field(() => Unit)
  unit: Unit;
}
