import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ValidRoles } from '../../users/enums/valid-roles.enum.js';
import { UserRoleGuard } from './user-role.guard.js';

describe('UserRoleGuard', () => {
  const reflector = { getAllAndOverride: vi.fn() };
  let guard: UserRoleGuard;

  const contextWith = (user?: { role: ValidRoles }) =>
    ({
      getHandler: () => undefined,
      getClass: () => undefined,
      getType: () => 'http',
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    vi.resetAllMocks();
    guard = new UserRoleGuard(reflector as unknown as Reflector);
  });

  it('permite el acceso si la ruta no define @RoleProtected()', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    expect(guard.canActivate(contextWith({ role: ValidRoles.USER }))).toBe(
      true,
    );
  });

  it('permite el acceso si @RoleProtected() está vacío', () => {
    reflector.getAllAndOverride.mockReturnValue([]);

    expect(guard.canActivate(contextWith({ role: ValidRoles.USER }))).toBe(
      true,
    );
  });

  it('permite al usuario cuyo rol está en la lista', () => {
    reflector.getAllAndOverride.mockReturnValue([ValidRoles.SUPERADMIN]);

    expect(
      guard.canActivate(contextWith({ role: ValidRoles.SUPERADMIN })),
    ).toBe(true);
  });

  it('permite si el rol coincide con cualquiera de varios', () => {
    reflector.getAllAndOverride.mockReturnValue([
      ValidRoles.SUPERADMIN,
      ValidRoles.USER,
    ]);

    expect(guard.canActivate(contextWith({ role: ValidRoles.USER }))).toBe(
      true,
    );
  });

  it('niega al usuario cuyo rol no está en la lista', () => {
    reflector.getAllAndOverride.mockReturnValue([ValidRoles.SUPERADMIN]);

    expect(guard.canActivate(contextWith({ role: ValidRoles.USER }))).toBe(
      false,
    );
  });

  it('lee el usuario del contexto de GraphQL', () => {
    reflector.getAllAndOverride.mockReturnValue([ValidRoles.SUPERADMIN]);
    const context = {
      getHandler: () => undefined,
      getClass: () => undefined,
      getType: () => 'graphql',
      getArgs: () => [
        undefined,
        {},
        { req: { user: { role: ValidRoles.SUPERADMIN } } },
        undefined,
      ],
    } as unknown as ExecutionContext;

    expect(guard.canActivate(context)).toBe(true);
  });

  it('niega si no hay usuario en la petición (falla cerrado)', () => {
    reflector.getAllAndOverride.mockReturnValue([ValidRoles.SUPERADMIN]);

    expect(guard.canActivate(contextWith(undefined))).toBe(false);
  });
});
