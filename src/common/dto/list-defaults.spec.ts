import { CategoriesResolver } from '../../categories/categories.resolver.js';
import { IngredientsResolver } from '../../ingredients/ingredients.resolver.js';
import { MealPlanResolver } from '../../meal-plan/meal-plan.resolver.js';
import { RecipesResolver } from '../../recipes/recipes.resolver.js';
import { UsersResolver } from '../../users/users.resolver.js';
import { PaginationInput } from './pagination.input.js';

// Las listas funcionan aunque no llegue ningún argumento opcional
describe('valores por defecto de los listados', () => {
  const service = { findAll: vi.fn(), findPage: vi.fn() };
  const actor = { id: 'user-1' };
  const build = <T>(Resolver: new (...args: never[]) => T): T =>
    new (Resolver as unknown as new (...args: unknown[]) => T)(service, {});

  beforeEach(() => vi.resetAllMocks());

  it('categorías', () => {
    void build(CategoriesResolver).categories();

    expect(service.findAll).toHaveBeenCalledWith(new PaginationInput());
  });

  it('ingredientes', () => {
    void build(IngredientsResolver).ingredients();

    expect(service.findAll).toHaveBeenCalledWith(
      undefined,
      new PaginationInput(),
    );
  });

  it('recetas', () => {
    void build(RecipesResolver).recipes();

    expect(service.findAll).toHaveBeenCalledWith({}, new PaginationInput());
  });

  it('usuarios', () => {
    void build(UsersResolver).users();

    expect(service.findPage).toHaveBeenCalledWith({});
  });

  it('planes semanales', () => {
    void build(MealPlanResolver).mealPlans(actor as never);

    expect(service.findPage).toHaveBeenCalledWith(actor, {}, undefined);
  });
});
