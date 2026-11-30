import { Field, ID, InputType, PartialType } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';
import { CreateIngredientDto } from './create-ingredient.dto.js';

// null no se toma como "no enviado": pasa por las validaciones del campo
@InputType()
export class UpdateIngredientInput extends PartialType(CreateIngredientDto, {
  skipNullProperties: false,
}) {
  @Field(() => ID)
  @IsUUID()
  id: string;
}
