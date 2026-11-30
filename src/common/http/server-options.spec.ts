import {
  buildCorsOptions,
  DEFAULT_PORT,
  resolvePort,
} from './server-options.js';

const env = (values: Record<string, string>) => (key: string) => values[key];

describe('opciones del servidor', () => {
  it('usa el puerto 9000 si no hay PORT', () => {
    expect(resolvePort(env({}))).toBe(DEFAULT_PORT);
    expect(DEFAULT_PORT).toBe(9000);
  });

  it('respeta PORT', () => {
    expect(resolvePort(env({ PORT: '4000' }))).toBe(4000);
  });

  it('limita CORS a los orígenes de CORS_ORIGIN', () => {
    const options = buildCorsOptions(
      env({ CORS_ORIGIN: 'https://a.test, https://b.test,' }),
    );

    expect(options.origin).toEqual(['https://a.test', 'https://b.test']);
  });

  it('en producción sin CORS_ORIGIN no admite otros orígenes', () => {
    expect(buildCorsOptions(env({ NODE_ENV: 'production' })).origin).toBe(
      false,
    );
  });

  it('en desarrollo admite cualquier origen', () => {
    expect(buildCorsOptions(env({ NODE_ENV: 'development' })).origin).toBe(
      true,
    );
  });
});
