import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { BaseService } from './base.service.js';
import { HandleErrors } from './handle-errors.decorator.js';

class SampleService extends BaseService {
  @HandleErrors()
  async run(error?: unknown): Promise<string> {
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- también llegan valores que no son Error
    if (error !== undefined) throw error;
    return Promise.resolve('listo');
  }
}

const pgError = (code: string) =>
  new QueryFailedError('SQL', [], Object.assign(new Error('pg'), { code }));

describe('BaseService', () => {
  const service = new SampleService();

  it('devuelve el resultado cuando no hay error', async () => {
    await expect(service.run()).resolves.toBe('listo');
  });

  it('relanza las excepciones de Nest sin cambiarlas', async () => {
    const error = new NotFoundException('No está');

    await expect(service.run(error)).rejects.toBe(error);
  });

  it.each(['23505', '23503'])(
    'traduce el código %s de la base a un conflicto',
    async (code) => {
      await expect(service.run(pgError(code))).rejects.toThrow(
        ConflictException,
      );
    },
  );

  it.each([new Error('detalle interno'), 'texto suelto'])(
    'oculta cualquier otro error: %s',
    async (error) => {
      await expect(service.run(error)).rejects.toThrow(
        new InternalServerErrorException('Error interno del servidor'),
      );
    },
  );
});
