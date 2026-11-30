import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { requestOf } from '../../common/context/request-of.js';
import { AuthenticatedUser } from '../interfaces/jwt-payload.interface.js';

// Solo en operaciones protegidas con GraphQlAuthGuard, que es quien deja el usuario en la petición
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser =>
    requestOf(context).user as AuthenticatedUser,
);
