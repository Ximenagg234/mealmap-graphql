import { Field, Int, ObjectType } from '@nestjs/graphql';

// Cada meta es null mientras el usuario no la configure
@ObjectType('Macros')
export class MacrosType {
  @Field(() => Int, { nullable: true })
  dailyCalories: number | null;

  @Field(() => Int, { nullable: true })
  dailyProtein: number | null;

  @Field(() => Int, { nullable: true })
  dailyCarbs: number | null;

  @Field(() => Int, { nullable: true })
  dailyFat: number | null;
}
