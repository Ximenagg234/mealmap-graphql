import { MIGRATIONS } from '../migrations/index.js';

describe('data-source del CLI de migraciones', () => {
  it('apunta a las migraciones y nunca sincroniza el esquema', async () => {
    const { default: dataSource } = await import('./data-source.js');

    expect(dataSource.options.synchronize).toBe(false);
    expect(dataSource.options.migrations).toBe(MIGRATIONS);
  });
});
