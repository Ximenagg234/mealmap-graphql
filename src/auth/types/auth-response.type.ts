import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class AuthResponse {
  @Field(() => String, {
    description: 'JWT para el encabezado Authorization: Bearer',
  })
  accessToken: string;
}
