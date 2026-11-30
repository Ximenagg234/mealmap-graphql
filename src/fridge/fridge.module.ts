import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ingredient } from '../ingredients/entities/ingredient.entity.js';
import { RecipeIngredient } from '../recipes/entities/recipe-ingredient.entity.js';
import { UserIngredient } from './entities/user-ingredient.entity.js';
import { FridgeService } from './fridge.service.js';
import { FridgeResolver } from './fridge.resolver.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserIngredient, Ingredient, RecipeIngredient]),
  ],
  providers: [FridgeService, FridgeResolver],
  exports: [TypeOrmModule, FridgeService],
})
export class FridgeModule {}
