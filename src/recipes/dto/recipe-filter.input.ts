import { Field, Float, ID, InputType, Int } from '@nestjs/graphql';
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

// Filtros opcionales del listado de recetas; se combinan entre sí
@InputType('RecipeFilterInput')
export class RecipeFilterInput {
  @IsOptional()
  @IsUUID()
  @Field(() => ID, { nullable: true })
  categoryId?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(120)
  @Field(() => String, { nullable: true })
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Field(() => Int, { nullable: true })
  maxPrepTime?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Field(() => Float, { nullable: true })
  maxCalories?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Field(() => Float, { nullable: true })
  minProtein?: number;
}
