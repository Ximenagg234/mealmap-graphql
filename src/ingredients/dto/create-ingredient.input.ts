import { Field, Float, InputType } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import {
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

// Ningún alimento pasa de ~900 kcal ni de 100 g de un macro por cada 100 g
const MAX_PER_100G = 900;
const MAX_GRAMS_PER_UNIT = 5000;

@InputType('CreateIngredientInput')
export class CreateIngredientInput {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  @Field(() => String)
  name: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_PER_100G)
  @Field(() => Float)
  caloriesPer100g: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_PER_100G)
  @Field(() => Float)
  proteinPer100g: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_PER_100G)
  @Field(() => Float)
  carbsPer100g: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_PER_100G)
  @Field(() => Float)
  fatPer100g: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(MAX_GRAMS_PER_UNIT)
  @Field(() => Float, { nullable: true })
  gramsPerUnit?: number | null;
}
