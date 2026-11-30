import {
  ConflictException,
  HttpException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import {
  isPgError,
  PG_FOREIGN_KEY_VIOLATION,
  PG_UNIQUE_VIOLATION,
} from '../database/pg-errors.js';

// Base de los servicios: ningún error se pierde ni llega al cliente con detalles internos
export abstract class BaseService {
  protected readonly logger = new Logger(this.constructor.name);

  handleException(error: unknown): never {
    // Las excepciones de Nest ya traen un mensaje pensado para el cliente
    if (error instanceof HttpException) {
      this.logger.warn(error.message);
      throw error;
    }
    if (isPgError(error, PG_UNIQUE_VIOLATION)) {
      this.logger.warn(String(error));
      throw new ConflictException('Ya existe un registro con esos datos');
    }
    if (isPgError(error, PG_FOREIGN_KEY_VIOLATION)) {
      this.logger.warn(String(error));
      throw new ConflictException(
        'La operación afecta registros relacionados con otros datos',
      );
    }
    this.logger.error(
      String(error),
      error instanceof Error ? error.stack : undefined,
    );
    throw new InternalServerErrorException('Error interno del servidor');
  }
}
