import { Field, InputType } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

@InputType('SignupInput')
export class SignupInput {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @Field(() => String)
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72) // límite de bcrypt
  @Field(() => String)
  password: string;
}
