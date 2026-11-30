import { SetMetadata } from '@nestjs/common';
import { ValidRoles } from '../../users/enums/valid-roles.enum.js';

export const ROLES_KEY = 'roles';

// Uso: @UseGuards(GraphQlAuthGuard, UserRoleGuard) + @RoleProtected(ValidRoles.SUPERADMIN)
export const RoleProtected = (...roles: ValidRoles[]) =>
  SetMetadata(ROLES_KEY, roles);
