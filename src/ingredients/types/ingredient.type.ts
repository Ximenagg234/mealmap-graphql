import { Field, Float, ID, ObjectType } from '@nestjs/graphql';

@ObjectType('Ingredient')
export class IngredientType {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => Float)
  caloriesPer100g: number;

  @Field(() => Float)
  proteinPer100g: number;

  @Field(() => Float)
  carbsPer100g: number;

  @Field(() => Float)
  fatPer100g: number;

  @Field(() => Float, {
    nullable: true,
    description: 'Peso aproximado de una unidad (g)',
  })
  gramsPerUnit: number | null;
}
