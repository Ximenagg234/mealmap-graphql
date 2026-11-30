import { Field, InputType } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ValidRoles } from '../enums/valid-roles.enum.js';

@InputType()
export class CreateUserInput {
  @Field(() => String)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  email: string;

  @Field(() => String)
  @IsString()
  @MinLength(8)
  @MaxLength(16)
  password: string;

  @Field(() => ValidRoles, { nullable: true })
  @IsOptional()
  @IsEnum(ValidRoles)
  role?: ValidRoles;
}
