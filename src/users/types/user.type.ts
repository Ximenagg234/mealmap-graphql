import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Role } from '../enums/role.enum.js';

registerEnumType(Role, { name: 'Role', description: 'Roles de la aplicación' });

// Vista pública de un usuario: la contraseña y el secreto del 2FA no forman parte del esquema
@ObjectType('User')
export class UserType {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  email: string;

  @Field(() => Role)
  role: Role;

  @Field(() => Boolean)
  twoFAEnabled: boolean;

  @Field(() => Date)
  createdAt: Date;
}
