import { ForbiddenException } from '@nestjs/common';
import type { AuthenticatedUser } from '../../auth/interfaces/jwt-payload.interface.js';
import { ValidRoles } from '../../users/enums/valid-roles.enum.js';

// Segundo nivel de autorización: el dueño del registro o un superadmin
export function assertOwnerOrSuperadmin(
  actor: AuthenticatedUser,
  ownerId: string,
): void {
  if (actor.role !== ValidRoles.SUPERADMIN && actor.id !== ownerId) {
    throw new ForbiddenException('No tienes permiso sobre este registro');
  }
}
