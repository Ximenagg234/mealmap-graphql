import { Controller, Get } from '@nestjs/common';

// Única ruta fuera de GraphQL: la usa la plataforma para saber si el servicio está vivo
@Controller('health')
export class HealthController {
  @Get()
  check(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
