import type { ConfigService } from '@nestjs/config';
import type { JwtModuleOptions } from '@nestjs/jwt';

const ONE_HOUR = 3600;

export const buildJwtOptions = (config: ConfigService): JwtModuleOptions => ({
  secret: config.getOrThrow<string>('JWT_SECRET'),
  signOptions: {
    expiresIn: Number(config.get('JWT_EXPIRES_IN_SECONDS') ?? ONE_HOUR),
  },
});
