import { Field, InputType } from '@nestjs/graphql';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';

@InputType('IngredientFilterInput')
export class ListIngredientsQueryDto {
  @ApiPropertyOptional({
    example: 'pollo',
    description: 'Filtra por nombre (contiene, sin distinguir mayúsculas)',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(80)
  @Field(() => String, { nullable: true })
  search?: string;
}
