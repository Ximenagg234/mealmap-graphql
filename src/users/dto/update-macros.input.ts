import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

// Metas diarias de macros. Todos los campos son opcionales (PATCH parcial).
@InputType('UpdateMacrosInput')
export class UpdateMacrosInput {
  @IsOptional()
  @IsInt()
  @Min(500)
  @Max(10000)
  @Field(() => Int, { nullable: true })
  dailyCalories?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000)
  @Field(() => Int, { nullable: true })
  dailyProtein?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1500)
  @Field(() => Int, { nullable: true })
  dailyCarbs?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(500)
  @Field(() => Int, { nullable: true })
  dailyFat?: number;
}
