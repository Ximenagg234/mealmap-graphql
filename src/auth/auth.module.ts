import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { AuthResolver } from './auth.resolver.js';
import { AuthService } from './auth.service.js';
import { RevokedToken } from './entities/revoked-token.entity.js';
import { buildJwtOptions } from './jwt-options.js';
import { GraphQlAuthGuard } from './guards/graphql-auth.guard.js';
import { UserRoleGuard } from './guards/user-role.guard.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';
import { TwoFactorService } from './two-factor.service.js';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    TypeOrmModule.forFeature([RevokedToken]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: buildJwtOptions,
    }),
  ],
  providers: [
    AuthService,
    AuthResolver,
    TwoFactorService,
    JwtStrategy,
    GraphQlAuthGuard,
    UserRoleGuard,
  ],
  exports: [AuthService, GraphQlAuthGuard, UserRoleGuard],
})
export class AuthModule {}
