import { INestApplication, ValidationPipe } from '@nestjs/common';
import { buildCorsOptions } from './common/http/server-options.js';

// Configuración compartida por main.ts y las pruebas de integración
export function configureApp(app: INestApplication): void {
  app.enableCors(buildCorsOptions((key) => process.env[key]));
  // Valida los DTOs y descarta campos que no estén declarados en ellos
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}
