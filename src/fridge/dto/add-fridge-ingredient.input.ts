import { Field, ID, InputType } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';

@InputType('AddFridgeIngredientInput')
export class AddFridgeIngredientInput {
  @IsUUID()
  @Field(() => ID)
  ingredientId: string;
}
