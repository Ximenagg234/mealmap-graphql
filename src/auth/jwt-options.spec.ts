import { ConfigService } from '@nestjs/config';
import { buildJwtOptions } from './jwt-options.js';

const config = (values: Record<string, string>) =>
  ({
    get: (key: string) => values[key],
    getOrThrow: (key: string) => values[key],
  }) as unknown as ConfigService;

describe('buildJwtOptions', () => {
  it('expira en una hora si no se configura otra duración', () => {
    expect(buildJwtOptions(config({ JWT_SECRET: 's' }))).toEqual({
      secret: 's',
      signOptions: { expiresIn: 3600 },
    });
  });

  it('respeta JWT_EXPIRES_IN_SECONDS', () => {
    const options = buildJwtOptions(
      config({ JWT_SECRET: 's', JWT_EXPIRES_IN_SECONDS: '60' }),
    );

    expect(options.signOptions?.expiresIn).toBe(60);
  });
});
