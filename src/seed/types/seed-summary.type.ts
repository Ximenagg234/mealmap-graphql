import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType('SeedCounter')
export class SeedCounterType {
  @Field(() => Int)
  created: number;

  @Field(() => Int)
  skipped: number;
}

@ObjectType('SeedSummary')
export class SeedSummaryType {
  @Field(() => SeedCounterType)
  categories: SeedCounterType;

  @Field(() => SeedCounterType)
  ingredients: SeedCounterType;

  @Field(() => SeedCounterType)
  recipes: SeedCounterType;

  @Field(() => SeedCounterType)
  admin: SeedCounterType;
}
