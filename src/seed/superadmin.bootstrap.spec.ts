import { ConfigService } from '@nestjs/config';
import { SeedService } from './seed.service.js';
import { SuperadminBootstrap } from './superadmin.bootstrap.js';

describe('SuperadminBootstrap', () => {
  const seedService = { ensureSuperadmin: vi.fn() };
  const build = (values: Record<string, string>) =>
    new SuperadminBootstrap(
      seedService as unknown as SeedService,
      { get: (key: string) => values[key] } as unknown as ConfigService,
    );
  const configured = {
    SUPERADMIN_EMAIL: 'admin@mealmap.test',
    SUPERADMIN_PASSWORD: 'clave-segura',
  };

  beforeEach(() => vi.resetAllMocks());

  it('no hace nada sin las variables del administrador', async () => {
    await build({}).onApplicationBootstrap();

    expect(seedService.ensureSuperadmin).not.toHaveBeenCalled();
  });

  it.each([true, false])(
    'asegura el superadmin (creado: %s)',
    async (created) => {
      seedService.ensureSuperadmin.mockResolvedValue(created);

      await build(configured).onApplicationBootstrap();

      expect(seedService.ensureSuperadmin).toHaveBeenCalledTimes(1);
    },
  );

  it('no detiene el arranque si la base falla', async () => {
    seedService.ensureSuperadmin.mockRejectedValue(new Error('sin tablas'));

    await expect(
      build(configured).onApplicationBootstrap(),
    ).resolves.toBeUndefined();
  });
});
