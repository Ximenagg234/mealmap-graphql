import { ValidRoles } from '../../users/enums/valid-roles.enum.js';

// Contenido firmado dentro del JWT
export interface JwtPayload {
  sub: string; // id del usuario
  email: string;
  jti: string; // id único del token (para poder revocarlo)
  exp: number; // expiración, en segundos desde epoch
}

// Lo que queda disponible en request.user tras validar el token
export interface AuthenticatedUser {
  id: string;
  email: string;
  role: ValidRoles;
  jti: string;
  exp: number;
}
