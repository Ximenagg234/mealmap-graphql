import { Field, ID, InputType } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';

@InputType()
export class UpdateMealPlanEntryInput {
  @Field(() => ID)
  @IsUUID()
  entryId: string;

  @Field(() => ID)
  @IsUUID()
  recipeId: string;
}
