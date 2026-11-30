import { formatError } from './format-error.js';

describe('formatError', () => {
  it.each([
    [400, 'BAD_REQUEST'],
    [401, 'UNAUTHENTICATED'],
    [403, 'FORBIDDEN'],
    [404, 'NOT_FOUND'],
    [409, 'CONFLICT'],
  ])('traduce el estado %i a %s', (statusCode, code) => {
    const result = formatError({
      message: 'detalle',
      extensions: { originalError: { statusCode }, stacktrace: ['interno'] },
    });

    expect(result.message).toBe('detalle');
    expect(result.extensions).toEqual({ code });
  });

  it('reúne los mensajes de validación', () => {
    const result = formatError({
      message: 'Bad Request Exception',
      extensions: {
        originalError: { statusCode: 400, message: ['uno', 'dos'] },
      },
    });

    expect(result.message).toBe('uno. dos');
    expect(result.extensions).toEqual({
      code: 'BAD_REQUEST',
      details: ['uno', 'dos'],
    });
  });

  it('conserva los errores propios de GraphQL', () => {
    const result = formatError({
      message: 'Cannot query field "x"',
      extensions: { code: 'GRAPHQL_VALIDATION_FAILED' },
    });

    expect(result.extensions).toEqual({ code: 'GRAPHQL_VALIDATION_FAILED' });
  });

  it.each([undefined, { code: 'INTERNAL_SERVER_ERROR', stacktrace: ['x'] }])(
    'oculta los errores inesperados',
    (extensions) => {
      const result = formatError({
        message: 'password de la base: 123',
        extensions,
      });

      expect(result.message).toBe('Error interno del servidor');
      expect(result.extensions).toEqual({ code: 'INTERNAL_SERVER_ERROR' });
    },
  );
});
