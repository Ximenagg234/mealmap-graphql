import { UseGuards } from '@nestjs/common';
import { Mutation, Resolver } from '@nestjs/graphql';
import { SeedKeyGuard } from './seed-key.guard.js';
import { SeedService } from './seed.service.js';
import { SeedSummaryType } from './types/seed-summary.type.js';

@Resolver()
export class SeedResolver {
  constructor(private readonly seedService: SeedService) {}

  // Sin sesión: crea el primer superadmin, así que se protege con el encabezado x-seed-key
  @Mutation(() => SeedSummaryType, { name: 'runSeed' })
  @UseGuards(SeedKeyGuard)
  runSeed(): Promise<SeedSummaryType> {
    return this.seedService.run();
  }
}
