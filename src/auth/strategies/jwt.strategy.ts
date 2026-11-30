import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service.js';
import { AuthService } from '../auth.service.js';
import {
  AuthenticatedUser,
  JwtPayload,
} from '../interfaces/jwt-payload.interface.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  // Se ejecuta solo si la firma y la expiración del token son válidas
  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    if (await this.authService.isTokenRevoked(payload.jti)) {
      throw new UnauthorizedException('Sesión cerrada');
    }
    // Consultar la cuenta hace que un cambio de rol o un borrado surtan efecto de inmediato
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('La cuenta ya no existe');
    }
    if (!user.isActive) {
      throw new UnauthorizedException('La cuenta está desactivada');
    }
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      jti: payload.jti,
      exp: payload.exp,
    };
  }
}
