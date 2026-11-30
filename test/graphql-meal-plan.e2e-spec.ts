import { INestApplication } from '@nestjs/common';
import { graphql, GraphqlResult } from './support/graphql.js';
import { createTestApp } from './support/test-app.js';

const PLAN = `id weekStartDate owner { email }
  days { dayOfWeek totals { calories } meals { id mealType recipe { id name calories } } }`;
const GENERATE = `mutation ($userId: ID) { generateMealPlan(userId: $userId) { ${PLAN} } }`;
const LIST = `query ($userId: ID, $page: PaginationInput) {
  mealPlans(userId: $userId, paginationInput: $page) { id owner { email } }
}`;
const ONE = `query ($id: ID!) { mealPlan(id: $id) { ${PLAN} } }`;
const SHOPPING = `query ($id: ID) { shoppingList(mealPlanId: $id) { items { name quantity unit label } } }`;
const UPDATE = `mutation ($input: UpdateMealPlanEntryInput!) {
  updateMealPlanEntry(updateMealPlanEntryInput: $input) { ${PLAN} }
}`;
const REMOVE = 'mutation ($id: ID!) { removeMealPlan(id: $id) }';

describe('GraphQL: planes semanales', () => {
  let app: INestApplication;
  let admin: string;
  let ana: string;
  let beto: string;
  let anaId: string;
  let anaPlan: any;
  const password = 'password123';
  const unknownId = '00000000-0000-4000-8000-000000000000';

  const codeOf = (result: GraphqlResult) => result.errors?.[0].extensions.code;
  const tokenOf = async (email: string, secret = password) => {
    const result = await graphql(
      app,
      'mutation ($input: LoginInput!) { login(loginInput: $input) { accessToken } }',
      { input: { email, password: secret } },
    );
    return result.data.login.accessToken as string;
  };
  const register = async (email: string) => {
    await graphql(
      app,
      'mutation ($input: SignupInput!) { signup(signupInput: $input) { id } }',
      {
        input: { email, password },
      },
    );
    const token = await tokenOf(email);
    await graphql(
      app,
      `
        mutation {
          updateMyMacros(
            updateMacrosInput: {
              dailyCalories: 2000
              dailyProtein: 150
              dailyCarbs: 200
              dailyFat: 67
            }
          ) {
            dailyCalories
          }
        }
      `,
      {},
      token,
    );
    return token;
  };

  beforeAll(async () => {
    ({ app } = await createTestApp());
    await graphql(
      app,
      'mutation { runSeed { admin { created } } }',
      {},
      undefined,
      {
        'x-seed-key': process.env.SEED_KEY as string,
      },
    );
    admin = await tokenOf(
      process.env.SUPERADMIN_EMAIL as string,
      process.env.SUPERADMIN_PASSWORD,
    );
    ana = await register('ana@example.com');
    beto = await register('beto@example.com');
    anaId = (await graphql(app, 'query { me { id } }', {}, ana)).data.me.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('exige sesión', async () => {
    expect(codeOf(await graphql(app, LIST))).toBe('UNAUTHENTICATED');
    expect(codeOf(await graphql(app, GENERATE))).toBe('UNAUTHENTICATED');
  });

  it('responde NOT_FOUND si aún no hay plan esta semana', async () => {
    const result = await graphql(
      app,
      'query { currentMealPlan { id } }',
      {},
      ana,
    );

    expect(codeOf(result)).toBe('NOT_FOUND');
  });

  it('genera un plan de 7 días y 4 comidas con su dueño en una sola consulta', async () => {
    const result = await graphql(app, GENERATE, {}, ana);
    anaPlan = result.data.generateMealPlan;

    expect(anaPlan.owner.email).toBe('ana@example.com');
    expect(anaPlan.days).toHaveLength(7);
    expect(
      anaPlan.days[0].meals.map((m: { mealType: string }) => m.mealType),
    ).toEqual(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']);
    const current = await graphql(
      app,
      'query { currentMealPlan { id } }',
      {},
      ana,
    );
    expect(current.data.currentMealPlan.id).toBe(anaPlan.id);
  });

  it('cada usuario lista solo sus planes y el superadmin todos', async () => {
    await graphql(app, GENERATE, {}, beto);

    const own = await graphql(app, LIST, {}, ana);
    const all = await graphql(app, LIST, {}, admin);
    const filtered = await graphql(app, LIST, { userId: anaId }, admin);
    const page = await graphql(
      app,
      LIST,
      { page: { limit: 1, skip: 1 } },
      admin,
    );

    expect(own.data.mealPlans).toEqual([
      { id: anaPlan.id, owner: { email: 'ana@example.com' } },
    ]);
    expect(all.data.mealPlans).toHaveLength(2);
    expect(filtered.data.mealPlans).toHaveLength(1);
    expect(page.data.mealPlans).toHaveLength(1);
    expect(codeOf(await graphql(app, LIST, { userId: anaId }, beto))).toBe(
      'FORBIDDEN',
    );
  });

  it('solo el dueño o el superadmin consultan un plan', async () => {
    expect(codeOf(await graphql(app, ONE, { id: anaPlan.id }, beto))).toBe(
      'FORBIDDEN',
    );
    expect(
      (await graphql(app, ONE, { id: anaPlan.id }, ana)).data.mealPlan.id,
    ).toBe(anaPlan.id);
    expect(
      (await graphql(app, ONE, { id: anaPlan.id }, admin)).data.mealPlan.id,
    ).toBe(anaPlan.id);
    expect(codeOf(await graphql(app, ONE, { id: unknownId }, ana))).toBe(
      'NOT_FOUND',
    );
    expect(codeOf(await graphql(app, ONE, { id: 'abc' }, ana))).toBe(
      'BAD_REQUEST',
    );
  });

  it('entrega la lista de compras propia o de un plan permitido', async () => {
    const current = await graphql(app, SHOPPING, {}, ana);
    const byId = await graphql(app, SHOPPING, { id: anaPlan.id }, admin);

    expect(current.data.shoppingList.items.length).toBeGreaterThan(0);
    expect(byId.data.shoppingList).toEqual(current.data.shoppingList);
    expect(codeOf(await graphql(app, SHOPPING, { id: anaPlan.id }, beto))).toBe(
      'FORBIDDEN',
    );
  });

  it('cambia la receta de una comida respetando la propiedad', async () => {
    const [first, second] = anaPlan.days[0].meals;
    const input = { entryId: first.id, recipeId: second.recipe.id };

    expect(codeOf(await graphql(app, UPDATE, { input }, beto))).toBe(
      'FORBIDDEN',
    );
    const result = await graphql(app, UPDATE, { input }, ana);

    expect(result.data.updateMealPlanEntry.days[0].meals[0].recipe.id).toBe(
      second.recipe.id,
    );
    const missingRecipe = { input: { ...input, recipeId: unknownId } };
    expect(codeOf(await graphql(app, UPDATE, missingRecipe, ana))).toBe(
      'NOT_FOUND',
    );
    const missingEntry = { input: { ...input, entryId: unknownId } };
    expect(codeOf(await graphql(app, UPDATE, missingEntry, ana))).toBe(
      'NOT_FOUND',
    );
  });

  it('el superadmin genera el plan de otro usuario; un usuario regular no', async () => {
    expect(codeOf(await graphql(app, GENERATE, { userId: anaId }, beto))).toBe(
      'FORBIDDEN',
    );

    const result = await graphql(app, GENERATE, { userId: anaId }, admin);

    expect(result.data.generateMealPlan.owner.email).toBe('ana@example.com');
    anaPlan = result.data.generateMealPlan;
  });

  it('elimina un plan respetando la propiedad', async () => {
    expect(codeOf(await graphql(app, REMOVE, { id: anaPlan.id }, beto))).toBe(
      'FORBIDDEN',
    );

    const result = await graphql(app, REMOVE, { id: anaPlan.id }, ana);

    expect(result.data.removeMealPlan).toBe(true);
    expect(codeOf(await graphql(app, ONE, { id: anaPlan.id }, ana))).toBe(
      'NOT_FOUND',
    );
  });
});
