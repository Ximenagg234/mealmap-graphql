import { Field, InputType } from '@nestjs/graphql';
import { IsString, Matches } from 'class-validator';

@InputType('VerifyTwoFactorInput')
export class Verify2faDto {
  @IsString()
  @Matches(/^\d{6}$/, { message: 'code debe ser un número de 6 dígitos' })
  @Field(() => String)
  code: string;
}
