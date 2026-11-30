import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SeedService } from './seed.service.js';

// Garantiza que un despliegue nuevo tenga con quién administrar sin pasos manuales
@Injectable()
export class SuperadminBootstrap implements OnApplicationBootstrap {
  private readonly logger = new Logger(SuperadminBootstrap.name);

  constructor(
    private readonly seedService: SeedService,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (
      !this.config.get('SUPERADMIN_EMAIL') ||
      !this.config.get('SUPERADMIN_PASSWORD')
    )
      return;
    try {
      if (await this.seedService.ensureSuperadmin()) {
        this.logger.log('Superadmin inicial creado');
      }
    } catch (error) {
      // La API puede seguir arrancando; runSeed permite reintentarlo
      this.logger.warn(
        `No se pudo crear el superadmin: ${(error as Error).message}`,
      );
    }
  }
}
