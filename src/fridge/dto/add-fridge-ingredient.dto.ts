import { Field, ID, InputType } from '@nestjs/graphql';
import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

@InputType('AddFridgeIngredientInput')
export class AddFridgeIngredientDto {
  @ApiProperty({
    example: '3262729e-49fe-4abd-9338-22d9ee8a9f38',
    description: 'Id del ingrediente (se consulta con GET /ingredients)',
  })
  @IsUUID()
  @Field(() => ID)
  ingredientId: string;
}
