import { Field, Float, ID, InputType } from '@nestjs/graphql';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsPositive, IsUUID, Max } from 'class-validator';
import { Unit } from '../enums/unit.enum.js';
import '../types/unit.type.js';

// Una línea de ingrediente de la receta; la cantidad es para la receta completa
@InputType('RecipeIngredientInput')
export class RecipeIngredientLineDto {
  @ApiProperty({
    example: '3262729e-49fe-4abd-9338-22d9ee8a9f38',
    description: 'Id del ingrediente',
  })
  @IsUUID()
  @Field(() => ID)
  ingredientId: string;

  @ApiProperty({
    example: 200,
    description: 'Cantidad para la receta completa, máximo 2 decimales',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(99999)
  @Field(() => Float)
  quantity: number;

  @ApiProperty({
    enum: Unit,
    example: Unit.GRAMS,
    description:
      "ml se calcula como g; 'unidad' solo sirve si el ingrediente tiene gramsPerUnit",
  })
  @IsEnum(Unit)
  @Field(() => Unit)
  unit: Unit;
}
