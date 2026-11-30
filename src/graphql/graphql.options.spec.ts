import { ConfigService } from '@nestjs/config';
import { buildGraphqlOptions } from './graphql.options.js';

const optionsFor = (nodeEnv: string) =>
  buildGraphqlOptions({ get: () => nodeEnv } as unknown as ConfigService);

describe('buildGraphqlOptions', () => {
  it('en desarrollo escribe el esquema en src/schema.gql', () => {
    expect(optionsFor('development').autoSchemaFile).toMatch(/schema\.gql$/);
  });

  it('fuera de desarrollo genera el esquema en memoria', () => {
    expect(optionsFor('production').autoSchemaFile).toBe(true);
  });

  it('entrega la petición en el contexto', () => {
    const context = optionsFor('test').context as (a: object) => object;

    expect(context({ req: 'petición', res: 'otra' })).toEqual({
      req: 'petición',
    });
  });
});
