import { Field, ID, InputType, PartialType } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';
import { CreateRecipeDto } from './create-recipe.dto.js';

// null no se toma como "no enviado": pasa por las validaciones del campo
@InputType()
export class UpdateRecipeInput extends PartialType(CreateRecipeDto, {
  skipNullProperties: false,
}) {
  @Field(() => ID)
  @IsUUID()
  id: string;
}
