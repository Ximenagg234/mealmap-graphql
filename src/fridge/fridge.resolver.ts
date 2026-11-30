import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface.js';
import { Role } from '../users/enums/role.enum.js';
import { AddFridgeIngredientDto } from './dto/add-fridge-ingredient.dto.js';
import { SuggestionsQueryDto } from './dto/suggestions-query.dto.js';
import { FridgeService } from './fridge.service.js';
import { FridgeItemType, FridgeSuggestionType } from './types/fridge.type.js';

// La nevera es personal: cada operación actúa sobre la del usuario del token
@Resolver()
@Auth(Role.USER)
export class FridgeResolver {
  constructor(private readonly fridgeService: FridgeService) {}

  @Query(() => [FridgeItemType], { name: 'fridge' })
  fridge(@CurrentUser() user: AuthenticatedUser): Promise<FridgeItemType[]> {
    return this.fridgeService.list(user.id);
  }

  @Query(() => [FridgeSuggestionType], { name: 'fridgeSuggestions' })
  fridgeSuggestions(
    @CurrentUser() user: AuthenticatedUser,
    @Args() { maxMissing }: SuggestionsQueryDto,
  ): Promise<FridgeSuggestionType[]> {
    return this.fridgeService.suggestions(user.id, maxMissing);
  }

  @Mutation(() => FridgeItemType, { name: 'addFridgeIngredient' })
  addFridgeIngredient(
    @CurrentUser() user: AuthenticatedUser,
    @Args('addFridgeIngredientInput') input: AddFridgeIngredientDto,
  ): Promise<FridgeItemType> {
    return this.fridgeService.add(user.id, input.ingredientId);
  }

  @Mutation(() => Boolean, { name: 'removeFridgeIngredient' })
  async removeFridgeIngredient(
    @CurrentUser() user: AuthenticatedUser,
    @Args('ingredientId', { type: () => ID }, ParseUUIDPipe)
    ingredientId: string,
  ): Promise<boolean> {
    await this.fridgeService.remove(user.id, ingredientId);
    return true;
  }
}
