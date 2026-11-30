import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface.js';

type EnvGetter = (key: string) => string | undefined;

export const DEFAULT_PORT = 9000;

export const resolvePort = (get: EnvGetter): number =>
  Number(get('PORT') || DEFAULT_PORT);

// En producción solo se aceptan los orígenes de CORS_ORIGIN; en desarrollo, cualquiera
export function buildCorsOptions(get: EnvGetter): CorsOptions {
  const allowed = (get('CORS_ORIGIN') ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (allowed.length > 0) return { origin: allowed };
  return { origin: get('NODE_ENV') !== 'production' };
}
