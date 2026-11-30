import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { RecipeIngredient } from '../recipes/entities/recipe-ingredient.entity.js';
import { Recipe } from '../recipes/entities/recipe.entity.js';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface.js';
import { assertOwnerOrSuperadmin } from '../common/auth/assert-owner.js';
import { PaginationInput } from '../common/dto/pagination.input.js';
import { Role } from '../users/enums/role.enum.js';
import { toUserResponse } from '../users/users.service.js';
import { UpdateMealPlanEntryInput } from './dto/update-meal-plan-entry.input.js';
import type { MealPlanView } from './types/meal-plan.type.js';
import { UsersService } from '../users/users.service.js';
import {
  ShoppingListResponse,
  WeeklyPlanResponse,
} from './dto/meal-plan-response.dto.js';
import { MealPlanEntry } from './entities/meal-plan-entry.entity.js';
import { MealPlan } from './entities/meal-plan.entity.js';
import { buildDays } from './plan-days.js';
import { generateWeeklyPlan, MacroGoals } from './meal-plan-generator.js';
import { buildShoppingList, ShoppingLine } from './shopping-list.js';
import { currentWeekStart } from './week.util.js';

const PLAN_RELATIONS = {
  user: true,
  entries: { recipe: true },
} as const;

const toView = (plan: MealPlan): MealPlanView => ({
  id: plan.id,
  weekStartDate: plan.weekStartDate,
  createdAt: plan.createdAt,
  owner: toUserResponse(plan.user),
  days: buildDays(plan.entries, (entry) => entry.recipe),
});

@Injectable()
export class MealPlanService {
  private readonly logger = new Logger(MealPlanService.name);

  constructor(
    @InjectRepository(MealPlan) private readonly plans: Repository<MealPlan>,
    @InjectRepository(MealPlanEntry)
    private readonly entries: Repository<MealPlanEntry>,
    @InjectRepository(Recipe) private readonly recipes: Repository<Recipe>,
    @InjectRepository(RecipeIngredient)
    private readonly recipeIngredients: Repository<RecipeIngredient>,
    private readonly usersService: UsersService,
  ) {}

  // Genera el plan de la semana actual. Si ya había uno, lo reemplaza.
  async generate(userId: string): Promise<WeeklyPlanResponse> {
    const goals = await this.getGoals(userId);

    const recipes = await this.recipes.find({ relations: { category: true } });
    if (recipes.length === 0) {
      throw new BadRequestException(
        'No hay recetas en el catálogo para armar el plan',
      );
    }

    const meals = generateWeeklyPlan(
      recipes.map((recipe) => ({
        id: recipe.id,
        name: recipe.name,
        category: recipe.category.name,
        calories: recipe.calories,
        protein: recipe.protein,
        carbs: recipe.carbs,
        fat: recipe.fat,
      })),
      goals,
    );

    const weekStartDate = currentWeekStart();
    await this.plans.manager.transaction(async (manager) => {
      // Al borrar el plan viejo se borran sus entradas (ON DELETE CASCADE)
      await manager.delete(MealPlan, { userId, weekStartDate });
      const plan = await manager.save(
        manager.create(MealPlan, { userId, weekStartDate }),
      );
      await manager.save(
        meals.map((meal) =>
          manager.create(MealPlanEntry, { mealPlanId: plan.id, ...meal }),
        ),
      );
    });

    return this.getCurrentPlan(userId);
  }

  // Lista de compras de la semana: lo que aporta cada comida del plan (1 porción de cada receta),
  // sumado por ingrediente
  async getShoppingList(userId: string): Promise<ShoppingListResponse> {
    return this.shoppingListOf(await this.findCurrentPlan(userId));
  }

  async getShoppingListFor(
    actor: AuthenticatedUser,
    mealPlanId?: string,
  ): Promise<ShoppingListResponse> {
    if (!mealPlanId) return this.getShoppingList(actor.id);
    return this.shoppingListOf(await this.findOwned(actor, mealPlanId));
  }

  private async shoppingListOf(plan: MealPlan): Promise<ShoppingListResponse> {
    const entries = await this.entries.find({
      where: { mealPlanId: plan.id },
      relations: { recipe: true },
    });
    const recipeIds = [...new Set(entries.map((entry) => entry.recipeId))];
    const recipeIngredients = await this.recipeIngredients.find({
      where: { recipeId: In(recipeIds) },
      relations: { ingredient: true },
    });

    const lines: ShoppingLine[] = entries.flatMap((entry) =>
      recipeIngredients
        .filter((ri) => ri.recipeId === entry.recipeId)
        .map((ri) => ({
          ingredientId: ri.ingredientId,
          name: ri.ingredient.name,
          unit: ri.unit,
          // La cantidad de la receta es para todas sus porciones; el plan usa una
          quantityPerServing: ri.quantity / entry.recipe.servingSize,
        })),
    );

    return {
      weekStartDate: plan.weekStartDate,
      items: buildShoppingList(lines),
    };
  }

  // Plan de la semana actual, agrupado por día y con los totales de macros de cada día
  async getCurrentPlan(userId: string): Promise<WeeklyPlanResponse> {
    const plan = await this.findCurrentPlan(userId);

    const entries = await this.entries.find({
      where: { mealPlanId: plan.id },
      relations: { recipe: true },
    });

    // La vista REST no incluye el id de cada comida ni todos los campos de la receta
    const days = buildDays(entries, ({ recipe }) => ({
      id: recipe.id,
      name: recipe.name,
      prepTimeMinutes: recipe.prepTimeMinutes,
      calories: recipe.calories,
      protein: recipe.protein,
      carbs: recipe.carbs,
      fat: recipe.fat,
    })).map((day) => ({
      ...day,
      meals: day.meals.map(({ mealType, recipe }) => ({ mealType, recipe })),
    }));

    return { id: plan.id, weekStartDate: plan.weekStartDate, days };
  }

  // Un usuario regular solo ve sus planes; el superadmin ve todos o filtra por usuario
  async findPage(
    actor: AuthenticatedUser,
    { limit = 10, skip = 0 }: PaginationInput,
    userId?: string,
  ): Promise<MealPlanView[]> {
    if (userId) assertOwnerOrSuperadmin(actor, userId);
    const ownerId = actor.role === Role.SUPERADMIN ? userId : actor.id;

    const plans = await this.plans.find({
      where: ownerId ? { userId: ownerId } : {},
      relations: PLAN_RELATIONS,
      order: { weekStartDate: 'DESC', createdAt: 'DESC' },
      take: limit,
      skip,
    });
    return plans.map(toView);
  }

  async findOne(actor: AuthenticatedUser, id: string): Promise<MealPlanView> {
    return toView(await this.findOwned(actor, id));
  }

  async findCurrent(userId: string): Promise<MealPlanView> {
    const { id } = await this.findCurrentPlan(userId);
    return toView(await this.findWithRelations(id));
  }

  async generateFor(actor: AuthenticatedUser, userId = actor.id): Promise<MealPlanView> {
    assertOwnerOrSuperadmin(actor, userId);
    const { id } = await this.generate(userId);
    this.logger.log(`Plan generado: ${id}`);
    return toView(await this.findWithRelations(id));
  }

  // Cambia la receta de una comida del plan
  async updateEntry(
    actor: AuthenticatedUser,
    { entryId, recipeId }: UpdateMealPlanEntryInput,
  ): Promise<MealPlanView> {
    const entry = await this.entries.findOne({
      where: { id: entryId },
      relations: { mealPlan: true },
    });
    if (!entry) throw new NotFoundException('Comida no encontrada');
    assertOwnerOrSuperadmin(actor, entry.mealPlan.userId);

    if (!(await this.recipes.existsBy({ id: recipeId }))) {
      throw new NotFoundException('Receta no encontrada');
    }
    await this.entries.update(entryId, { recipeId });
    return toView(await this.findWithRelations(entry.mealPlanId));
  }

  async remove(actor: AuthenticatedUser, id: string): Promise<void> {
    await this.findOwned(actor, id);
    await this.plans.delete(id);
    this.logger.log(`Plan eliminado: ${id}`);
  }

  private async findOwned(actor: AuthenticatedUser, id: string): Promise<MealPlan> {
    const plan = await this.findWithRelations(id);
    assertOwnerOrSuperadmin(actor, plan.userId);
    return plan;
  }

  // Carga dueño, comidas y recetas juntos para no consultar una vez por cada fila
  private async findWithRelations(id: string): Promise<MealPlan> {
    const plan = await this.plans.findOne({ where: { id }, relations: PLAN_RELATIONS });
    if (!plan) throw new NotFoundException('Plan no encontrado');
    return plan;
  }

  private async findCurrentPlan(userId: string): Promise<MealPlan> {
    const plan = await this.plans.findOneBy({
      userId,
      weekStartDate: currentWeekStart(),
    });
    if (!plan) {
      throw new NotFoundException(
        'No tienes un plan para esta semana. Genera uno con POST /meal-plan/generate',
      );
    }
    return plan;
  }

  // Metas diarias del usuario; si falta alguna no se puede armar el plan
  private async getGoals(userId: string): Promise<MacroGoals> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('Usuario no encontrado');

    const { dailyCalories, dailyProtein, dailyCarbs, dailyFat } = user;
    if (
      dailyCalories == null ||
      dailyProtein == null ||
      dailyCarbs == null ||
      dailyFat == null
    ) {
      throw new BadRequestException(
        'Configura tus metas de calorías, proteína, carbohidratos y grasas con PATCH /users/me/macros antes de generar el plan',
      );
    }
    return {
      calories: dailyCalories,
      protein: dailyProtein,
      carbs: dailyCarbs,
      fat: dailyFat,
    };
  }
}
