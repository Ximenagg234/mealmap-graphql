import { NestFactory } from '@nestjs/core';

vi.mock('./app.module.js', () => ({ AppModule: class {} }));

describe('arranque', () => {
  it('configura la aplicación y escucha en el puerto indicado', async () => {
    const app = {
      enableCors: vi.fn(),
      useGlobalPipes: vi.fn(),
      listen: vi.fn(),
    };
    vi.spyOn(NestFactory, 'create').mockResolvedValue(app as never);
    vi.stubEnv('PORT', '4321');

    await import('./main.js');

    expect(app.enableCors).toHaveBeenCalled();
    expect(app.useGlobalPipes).toHaveBeenCalled();
    expect(app.listen).toHaveBeenCalledWith(4321);
    vi.unstubAllEnvs();
  });
});
