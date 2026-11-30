import { Module } from '@nestjs/common';
import { SeedKeyGuard } from './seed-key.guard.js';
import { SeedService } from './seed.service.js';
import { SeedResolver } from './seed.resolver.js';
import { SuperadminBootstrap } from './superadmin.bootstrap.js';

@Module({
  providers: [SeedService, SeedKeyGuard, SeedResolver, SuperadminBootstrap],
})
export class SeedModule {}
