import { Module } from '@nestjs/common';
import { SeedController } from './seed.controller.js';
import { SeedKeyGuard } from './seed-key.guard.js';
import { SeedService } from './seed.service.js';
import { SeedResolver } from './seed.resolver.js';

@Module({
  controllers: [SeedController],
  providers: [SeedService, SeedKeyGuard, SeedResolver],
})
export class SeedModule {}
