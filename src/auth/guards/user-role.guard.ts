import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { requestOf } from '../../common/context/request-of.js';
import { ValidRoles } from '../../users/enums/valid-roles.enum.js';
import { ROLES_KEY } from '../decorators/role-protected.decorator.js';

// Debe ir después de GraphQlAuthGuard: @UseGuards(GraphQlAuthGuard, UserRoleGuard)
@Injectable()
export class UserRoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<
      ValidRoles[] | undefined
    >(ROLES_KEY, [context.getHandler(), context.getClass()]);
    // Sin @RoleProtected() la ruta no exige un rol específico
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const { user } = requestOf(context);
    return !!user && requiredRoles.includes(user.role);
  }
}
