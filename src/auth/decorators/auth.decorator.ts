import { applyDecorators, UseGuards } from '@nestjs/common';
import { ValidRoles } from '../../users/enums/valid-roles.enum.js';
import { GraphQlAuthGuard } from '../guards/graphql-auth.guard.js';
import { UserRoleGuard } from '../guards/user-role.guard.js';
import { RoleProtected } from './role-protected.decorator.js';

// Sin roles solo exige una sesión válida
export const Auth = (...roles: ValidRoles[]) =>
  applyDecorators(
    RoleProtected(...roles),
    UseGuards(GraphQlAuthGuard, UserRoleGuard),
  );
