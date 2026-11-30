import { Field, ID, InputType, PartialType } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';
import { CreateRecipeInput } from './create-recipe.input.js';

// null no se toma como "no enviado": pasa por las validaciones del campo
@InputType()
export class UpdateRecipeInput extends PartialType(CreateRecipeInput, {
  skipNullProperties: false,
}) {
  @Field(() => ID)
  @IsUUID()
  id: string;
}
