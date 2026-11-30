import { Field, ID, InputType, PartialType } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';
import { CreateCategoryDto } from './create-category.dto.js';

// null no se toma como "no enviado": pasa por las validaciones del campo
@InputType()
export class UpdateCategoryInput extends PartialType(CreateCategoryDto, {
  skipNullProperties: false,
}) {
  @Field(() => ID)
  @IsUUID()
  id: string;
}
