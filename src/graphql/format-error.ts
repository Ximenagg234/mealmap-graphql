import { Logger } from '@nestjs/common';
import type { GraphQLFormattedError } from 'graphql';

const CODES: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHENTICATED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
};

const INTERNAL = 'INTERNAL_SERVER_ERROR';

interface OriginalError {
  statusCode?: number;
  message?: string | string[];
}

const logger = new Logger('GraphQL');

// Respuesta uniforme: código estable, mensaje legible y nunca detalles internos
export function formatError(
  error: GraphQLFormattedError,
): GraphQLFormattedError {
  const original = error.extensions?.originalError as OriginalError | undefined;
  const status =
    original?.statusCode ?? (error.extensions?.status as number | undefined);
  const code =
    (status && CODES[status]) ||
    (error.extensions?.code as string | undefined) ||
    INTERNAL;

  if (code === INTERNAL) {
    logger.error(error.message);
    return {
      message: 'Error interno del servidor',
      path: error.path,
      extensions: { code },
    };
  }

  // La validación de entradas devuelve un mensaje por cada regla incumplida
  const details = Array.isArray(original?.message)
    ? original.message
    : undefined;
  return {
    message: details ? details.join('. ') : error.message,
    locations: error.locations,
    path: error.path,
    extensions: details ? { code, details } : { code },
  };
}
