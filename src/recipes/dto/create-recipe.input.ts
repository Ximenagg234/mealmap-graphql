import { Field, ID, InputType, Int } from '@nestjs/graphql';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { RecipeIngredientInput } from './recipe-ingredient.input.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

// Los macros no se envían: el servidor los calcula a partir de los ingredientes
@InputType('CreateRecipeInput')
export class CreateRecipeInput {
  @Transform(trim)
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  @Field(() => String)
  name: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(1000)
  @Field(() => String, { nullable: true })
  description?: string | null;

  @IsInt()
  @Min(1)
  @Max(600)
  @Field(() => Int)
  prepTimeMinutes: number;

  @IsInt()
  @Min(1)
  @Max(50)
  @Field(() => Int)
  servingSize: number;

  @IsUUID()
  @Field(() => ID)
  categoryId: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ArrayUnique((line: RecipeIngredientInput) => line?.ingredientId, {
    message: 'Un ingrediente no puede repetirse en la misma receta',
  })
  @ValidateNested({ each: true })
  @Type(() => RecipeIngredientInput)
  @Field(() => [RecipeIngredientInput])
  ingredients: RecipeIngredientInput[];
}
