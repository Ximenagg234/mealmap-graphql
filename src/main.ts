import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { resolvePort } from './common/http/server-options.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const port = resolvePort((key) => process.env[key]);
  await app.listen(port);
  new Logger('Bootstrap').log(
    `GraphQL disponible en el puerto ${port}, ruta /graphql`,
  );
}
await bootstrap();
