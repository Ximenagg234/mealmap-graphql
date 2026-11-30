import { Field, InputType } from '@nestjs/graphql';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

@InputType('CreateCategoryInput')
export class CreateCategoryDto {
  @ApiProperty({
    example: 'Alto en proteína',
    description: 'Nombre único (sin distinguir mayúsculas)',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  @Field(() => String)
  name: string;
}
