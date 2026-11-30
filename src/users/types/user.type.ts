import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import { ValidRoles } from '../enums/valid-roles.enum.js';

registerEnumType(ValidRoles, {
  name: 'ValidRoles',
  description: 'Roles de la aplicación',
});

// Vista pública de un usuario: la contraseña y el secreto del 2FA no forman parte del esquema
@ObjectType('User')
export class UserType {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  email: string;

  @Field(() => ValidRoles)
  role: ValidRoles;

  @Field(() => Boolean)
  twoFAEnabled: boolean;

  @Field(() => Boolean)
  isActive: boolean;

  @Field(() => Date)
  createdAt: Date;
}
