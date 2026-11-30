import { ForbiddenException } from '@nestjs/common';
import type { AuthenticatedUser } from '../../auth/interfaces/jwt-payload.interface.js';
import { Role } from '../../users/enums/role.enum.js';

// Segundo nivel de autorización: el dueño del registro o un superadmin
export function assertOwnerOrSuperadmin(
  actor: AuthenticatedUser,
  ownerId: string,
): void {
  if (actor.role !== Role.SUPERADMIN && actor.id !== ownerId) {
    throw new ForbiddenException('No tienes permiso sobre este registro');
  }
}
