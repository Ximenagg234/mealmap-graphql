import { Field, ID, InputType, PartialType } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';
import { CreateIngredientInput } from './create-ingredient.input.js';

// null no se toma como "no enviado": pasa por las validaciones del campo
@InputType()
export class UpdateIngredientInput extends PartialType(CreateIngredientInput, {
  skipNullProperties: false,
}) {
  @Field(() => ID)
  @IsUUID()
  id: string;
}
