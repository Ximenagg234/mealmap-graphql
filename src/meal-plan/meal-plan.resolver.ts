import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface.js';
import { PaginationInput } from '../common/dto/pagination.input.js';
import { UpdateMealPlanEntryInput } from './dto/update-meal-plan-entry.input.js';
import { MealPlanService } from './meal-plan.service.js';
import { MealPlanView } from './types/meal-plan.type.js';
import { ShoppingListType } from './types/shopping-list.type.js';

const OPTIONAL_ID = { type: () => ID, nullable: true } as const;
const optionalUuid = new ParseUUIDPipe({ optional: true });

// Todas las operaciones exigen sesión; la propiedad de cada plan se verifica en el servicio
@Resolver(() => MealPlanView)
@Auth()
export class MealPlanResolver {
  constructor(private readonly mealPlanService: MealPlanService) {}

  @Query(() => [MealPlanView], { name: 'mealPlans' })
  mealPlans(
    @CurrentUser() user: AuthenticatedUser,
    @Args('paginationInput', { nullable: true }) pagination?: PaginationInput,
    @Args('userId', OPTIONAL_ID, optionalUuid) userId?: string,
  ): Promise<MealPlanView[]> {
    return this.mealPlanService.findPage(user, pagination ?? {}, userId);
  }

  @Query(() => MealPlanView, { name: 'mealPlan' })
  mealPlan(
    @CurrentUser() user: AuthenticatedUser,
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<MealPlanView> {
    return this.mealPlanService.findOne(user, id);
  }

  @Query(() => MealPlanView, { name: 'currentMealPlan' })
  currentMealPlan(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<MealPlanView> {
    return this.mealPlanService.findCurrent(user.id);
  }

  @Query(() => ShoppingListType, { name: 'shoppingList' })
  shoppingList(
    @CurrentUser() user: AuthenticatedUser,
    @Args('mealPlanId', OPTIONAL_ID, optionalUuid) mealPlanId?: string,
  ): Promise<ShoppingListType> {
    return this.mealPlanService.getShoppingListFor(user, mealPlanId);
  }

  @Mutation(() => MealPlanView, { name: 'generateMealPlan' })
  generateMealPlan(
    @CurrentUser() user: AuthenticatedUser,
    @Args('userId', OPTIONAL_ID, optionalUuid) userId?: string,
  ): Promise<MealPlanView> {
    return this.mealPlanService.generateFor(user, userId ?? undefined);
  }

  @Mutation(() => MealPlanView, { name: 'updateMealPlanEntry' })
  updateMealPlanEntry(
    @CurrentUser() user: AuthenticatedUser,
    @Args('updateMealPlanEntryInput') input: UpdateMealPlanEntryInput,
  ): Promise<MealPlanView> {
    return this.mealPlanService.updateEntry(user, input);
  }

  @Mutation(() => Boolean, { name: 'removeMealPlan' })
  async removeMealPlan(
    @CurrentUser() user: AuthenticatedUser,
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<boolean> {
    await this.mealPlanService.remove(user, id);
    return true;
  }
}
