import { Field, InputType } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, Matches } from 'class-validator';

@InputType('LoginInput')
export class LoginInput {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @Field(() => String)
  email: string;

  @IsString()
  @Field(() => String)
  password: string;

  // Código de Google Authenticator; obligatorio solo si el usuario tiene 2FA activo
  @IsOptional()
  @Matches(/^\d{6}$/, { message: 'totpCode debe ser un número de 6 dígitos' })
  @Field(() => String, { nullable: true })
  totpCode?: string;
}
