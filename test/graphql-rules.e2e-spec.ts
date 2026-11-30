import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { generate } from 'otplib';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { graphql, GraphqlResult } from './support/graphql.js';
import { createTestApp } from './support/test-app.js';

describe('GraphQL: reglas de seguridad y de negocio', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let user: string;
  let userId: string;
  const password = 'password123';
  const email = 'ana@example.com';
  const goals = {
    dailyCalories: 2000,
    dailyProtein: 150,
    dailyCarbs: 200,
    dailyFat: 67,
  };

  const codeOf = (result: GraphqlResult) => result.errors?.[0].extensions.code;
  const seedHeaders = () => ({ 'x-seed-key': process.env.SEED_KEY as string });
  const login = async () => {
    const result = await graphql(
      app,
      'mutation ($input: LoginInput!) { login(loginInput: $input) { accessToken } }',
      { input: { email, password } },
    );
    return result.data?.login.accessToken as string;
  };
  const setGoals = (input: Record<string, number>) =>
    graphql(
      app,
      'mutation ($input: UpdateMacrosInput!) { updateMyMacros(updateMacrosInput: $input) { dailyCalories dailyProtein } }',
      { input },
      user,
    );

  beforeAll(async () => {
    ({ app, dataSource } = await createTestApp());
    await graphql(
      app,
      'mutation { runSeed { admin { created } } }',
      {},
      undefined,
      seedHeaders(),
    );
    const signup = await graphql(
      app,
      'mutation ($input: SignupInput!) { signup(signupInput: $input) { id } }',
      { input: { email, password } },
    );
    userId = signup.data.signup.id;
    user = await login();
  });

  afterAll(async () => {
    await app.close();
  });

  it('responde en /health sin autenticación', async () => {
    await request(app.getHttpServer())
      .get('/health')
      .expect(200, { status: 'ok' });
  });

  it('guarda la contraseña cifrada', async () => {
    const [row] = await dataSource.query(
      'SELECT password FROM users WHERE id = $1',
      [userId],
    );

    expect(row.password).toMatch(/^\$2[aby]\$/);
  });

  it('signup no permite elegir el rol', async () => {
    const result = await graphql(
      app,
      'mutation { signup(signupInput: { email: "x@example.com", password: "password123", role: SUPERADMIN }) { id } }',
    );

    expect(codeOf(result)).toBe('GRAPHQL_VALIDATION_FAILED');
  });

  it.each([
    'query { me { id } }',
    'query { users { id } }',
    'query { categories { id } }',
    'query { ingredients { id } }',
    'query { recipes { id } }',
    'query { fridge { name } }',
    'query { mealPlans { id } }',
    'query { shoppingList { weekStartDate } }',
    'mutation { logout }',
    'mutation { enableTwoFactor { secret } }',
    'mutation { createCategory(createCategoryInput: { name: "Nueva" }) { id } }',
    'mutation { generateMealPlan { id } }',
  ])('exige sesión: %s', async (query) => {
    expect(codeOf(await graphql(app, query))).toBe('UNAUTHENTICATED');
  });

  it('rechaza un token expirado', async () => {
    const expired = await app
      .get(JwtService)
      .signAsync({ sub: userId, email }, { jwtid: 'expirado', expiresIn: -10 });

    expect(codeOf(await graphql(app, 'query { me { id } }', {}, expired))).toBe(
      'UNAUTHENTICATED',
    );
  });

  it('pide las metas antes de generar un plan', async () => {
    const result = await graphql(
      app,
      'mutation { generateMealPlan { id } }',
      {},
      user,
    );

    expect(codeOf(result)).toBe('BAD_REQUEST');
    expect(result.errors?.[0].message).toContain('updateMyMacros');
  });

  it.each<Record<string, number>>([
    { dailyCalories: 100 },
    { dailyCalories: 20000 },
    { dailyProtein: -1 },
    { dailyCarbs: 5000 },
    { dailyFat: 900 },
  ])('valida los rangos de las metas: %o', async (input) => {
    expect(codeOf(await setGoals(input))).toBe('BAD_REQUEST');
  });

  it('actualiza solo las metas enviadas', async () => {
    await setGoals(goals);

    const result = await setGoals({ dailyProtein: 140 });

    expect(result.data.updateMyMacros).toEqual({
      dailyCalories: 2000,
      dailyProtein: 140,
    });
    await setGoals(goals);
  });

  describe('plan generado', () => {
    let plan: any;
    const GENERATE = `mutation { generateMealPlan { id weekStartDate days {
      totals { calories }
      meals { mealType recipe { id category { name } } } } } }`;

    beforeAll(async () => {
      plan = (await graphql(app, GENERATE, {}, user)).data.generateMealPlan;
    });

    it('empieza un lunes', () => {
      expect(new Date(`${plan.weekStartDate}T00:00:00Z`).getUTCDay()).toBe(1);
    });

    it('respeta las categorías y no repite recetas en un día', () => {
      for (const day of plan.days) {
        const ids = day.meals.map((m: any) => m.recipe.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(day.meals[0].recipe.category.name).toBe('Desayuno');
        expect(day.meals[3].recipe.category.name).toBe('Snack');
      }
    });

    it('queda cerca de la meta de calorías (±15 %)', () => {
      for (const day of plan.days) {
        const deviation =
          Math.abs(day.totals.calories - goals.dailyCalories) /
          goals.dailyCalories;
        expect(deviation).toBeLessThanOrEqual(0.15);
      }
    });

    it('reemplaza el plan de la semana en lugar de duplicarlo', async () => {
      const again = await graphql(app, GENERATE, {}, user);

      expect(again.data.generateMealPlan.id).not.toBe(plan.id);
      const [count] = await dataSource.query(
        `SELECT (SELECT COUNT(*) FROM meal_plans)::int AS plans,
                (SELECT COUNT(*) FROM meal_plan_entries)::int AS entries`,
      );
      expect(count).toEqual({ plans: 1, entries: 28 });
    });

    it('arma la lista de compras igual que una suma independiente en SQL', async () => {
      const result = await graphql(
        app,
        'query { shoppingList { items { name quantity } } }',
        {},
        user,
      );
      const expected: { name: string; quantity: string }[] =
        await dataSource.query(
          `SELECT i.name, CEIL(ROUND(SUM(ri.quantity / r."servingSize")::numeric, 6)) AS quantity
           FROM meal_plan_entries e
           JOIN recipes r ON r.id = e."recipeId"
           JOIN recipe_ingredients ri ON ri."recipeId" = r.id
           JOIN ingredients i ON i.id = ri."ingredientId"
          GROUP BY i.name, ri.unit`,
        );

      const sortByName = (a: { name: string }, b: { name: string }) =>
        a.name.localeCompare(b.name);
      expect([...result.data.shoppingList.items].sort(sortByName)).toEqual(
        expected
          .map((row) => ({ name: row.name, quantity: Number(row.quantity) }))
          .sort(sortByName),
      );
    });

    it('no permite borrar una receta asignada a un plan', async () => {
      const admin = await graphql(
        app,
        'mutation ($input: LoginInput!) { login(loginInput: $input) { accessToken } }',
        {
          input: {
            email: process.env.SUPERADMIN_EMAIL,
            password: process.env.SUPERADMIN_PASSWORD,
          },
        },
      );
      const current = await graphql(
        app,
        'query { currentMealPlan { days { meals { recipe { id } } } } }',
        {},
        user,
      );

      const result = await graphql(
        app,
        'mutation ($id: ID!) { removeRecipe(id: $id) }',
        { id: current.data.currentMealPlan.days[0].meals[0].recipe.id },
        admin.data.login.accessToken,
      );

      expect(codeOf(result)).toBe('CONFLICT');
    });
  });

  it('deshabilita la carga de datos si falta SEED_KEY', async () => {
    const original = process.env.SEED_KEY as string;
    process.env.SEED_KEY = '';

    const result = await graphql(
      app,
      'mutation { runSeed { admin { created } } }',
      {},
      undefined,
      {
        'x-seed-key': original,
      },
    );

    process.env.SEED_KEY = original;
    expect(codeOf(result)).toBe('FORBIDDEN');
  });

  it('protege la activación del 2FA ante códigos inválidos y repeticiones', async () => {
    const VERIFY =
      'mutation ($code: String!) { verifyTwoFactor(verifyTwoFactorInput: { code: $code }) }';
    const ENABLE = 'mutation { enableTwoFactor { secret } }';
    const verify = (code: string) => graphql(app, VERIFY, { code }, user);

    expect(codeOf(await verify('123456'))).toBe('BAD_REQUEST');
    const { secret } = (await graphql(app, ENABLE, {}, user)).data
      .enableTwoFactor;
    expect(codeOf(await verify('12'))).toBe('BAD_REQUEST');
    const valid = await generate({ secret });
    expect(codeOf(await verify(valid === '000000' ? '111111' : '000000'))).toBe(
      'BAD_REQUEST',
    );

    expect((await verify(valid)).data.verifyTwoFactor).toBe(true);
    expect(codeOf(await graphql(app, ENABLE, {}, user))).toBe('CONFLICT');
  });
});
