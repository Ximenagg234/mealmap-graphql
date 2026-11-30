import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';

@ObjectType('Recipe')
export class RecipeType {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => String, { nullable: true })
  description: string | null;

  @Field(() => Int)
  prepTimeMinutes: number;

  @Field(() => Int, { description: 'Porciones que rinde la receta completa' })
  servingSize: number;

  @Field(() => Float, { description: 'Calorías por porción' })
  calories: number;

  @Field(() => Float)
  protein: number;

  @Field(() => Float)
  carbs: number;

  @Field(() => Float)
  fat: number;
}
