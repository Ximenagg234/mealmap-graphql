import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { graphql, GraphqlResult } from './support/graphql.js';
import { createTestApp } from './support/test-app.js';

const SEED = 'mutation { runSeed { recipes { created } admin { created } } }';
const RECIPE = `id name servingSize calories category { id name }
  ingredients { quantity unit ingredient { id name } }`;

describe('GraphQL: catálogo, nevera y carga de datos', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let admin: string;
  let user: string;
  let categoryId: string;
  let ingredientId: string;
  let recipeId: string;
  const unknownId = '00000000-0000-4000-8000-000000000000';
  const password = 'password123';

  const codeOf = (result: GraphqlResult) => result.errors?.[0].extensions.code;
  const run = (query: string, variables = {}, token = admin) =>
    graphql(app, query, variables, token);
  const tokenOf = async (email: string, secret = password) => {
    const result = await graphql(
      app,
      'mutation ($input: LoginInput!) { login(loginInput: $input) { accessToken } }',
      { input: { email, password: secret } },
    );
    return result.data.login.accessToken as string;
  };

  beforeAll(async () => {
    ({ app, dataSource } = await createTestApp());
  });

  afterAll(async () => {
    await app.close();
  });

  describe('runSeed', () => {
    it('exige la llave correcta', async () => {
      expect(codeOf(await graphql(app, SEED))).toBe('FORBIDDEN');
      const wrong = await graphql(app, SEED, {}, undefined, {
        'x-seed-key': 'otra',
      });
      expect(codeOf(wrong)).toBe('FORBIDDEN');
    });

    it('carga los datos y es idempotente', async () => {
      const headers = { 'x-seed-key': process.env.SEED_KEY as string };

      const first = await graphql(app, SEED, {}, undefined, headers);
      const second = await graphql(app, SEED, {}, undefined, headers);

      expect(first.data.runSeed.recipes.created).toBeGreaterThan(0);
      expect(second.data.runSeed).toEqual({
        recipes: { created: 0 },
        admin: { created: 0 },
      });
      admin = await tokenOf(
        process.env.SUPERADMIN_EMAIL as string,
        process.env.SUPERADMIN_PASSWORD,
      );
      await graphql(
        app,
        'mutation ($input: SignupInput!) { signup(signupInput: $input) { id } }',
        {
          input: { email: 'user@example.com', password },
        },
      );
      user = await tokenOf('user@example.com');
    });
  });

  describe('categorías', () => {
    const CREATE = `mutation ($input: CreateCategoryInput!) {
      createCategory(createCategoryInput: $input) { id name } }`;
    const UPDATE = `mutation ($input: UpdateCategoryInput!) {
      updateCategory(updateCategoryInput: $input) { id name } }`;

    it('solo el superadmin las crea', async () => {
      const input = { name: 'Postres' };

      expect(codeOf(await run(CREATE, { input }, user))).toBe('FORBIDDEN');
      categoryId = (await run(CREATE, { input })).data.createCategory.id;
      expect(codeOf(await run(CREATE, { input: { name: 'POSTRES' } }))).toBe(
        'CONFLICT',
      );
    });

    it('cualquier usuario las lista paginadas y consulta una', async () => {
      const list = await run(
        'query { categories(paginationInput: { limit: 2 }) { id name } }',
        {},
        user,
      );
      const one = await run(
        'query ($id: ID!) { category(id: $id) { name } }',
        { id: categoryId },
        user,
      );

      expect(list.data.categories).toHaveLength(2);
      expect(one.data.category.name).toBe('Postres');
    });

    it('actualiza y rechaza un nombre nulo', async () => {
      const renamed = await run(UPDATE, {
        input: { id: categoryId, name: 'Dulces' },
      });

      expect(renamed.data.updateCategory.name).toBe('Dulces');
      expect(
        codeOf(await run(UPDATE, { input: { id: categoryId, name: null } })),
      ).toBe('BAD_REQUEST');
    });
  });

  describe('ingredientes', () => {
    const CREATE = `mutation ($input: CreateIngredientInput!) {
      createIngredient(createIngredientInput: $input) { id gramsPerUnit } }`;
    const input = {
      name: 'Quinua de prueba',
      caloriesPer100g: 368,
      proteinPer100g: 14,
      carbsPer100g: 64,
      fatPer100g: 6,
    };

    it('crea con validación de rangos', async () => {
      expect(codeOf(await run(CREATE, { input }, user))).toBe('FORBIDDEN');
      const invalid = await run(CREATE, {
        input: { ...input, caloriesPer100g: -1 },
      });
      expect(codeOf(invalid)).toBe('BAD_REQUEST');

      ingredientId = (await run(CREATE, { input })).data.createIngredient.id;
    });

    it('busca por nombre, consulta y actualiza', async () => {
      const found = await run(
        'query { ingredients(filterInput: { search: "de prueba" }) { id } }',
        {},
        user,
      );
      const updated = await run(
        `mutation ($input: UpdateIngredientInput!) {
          updateIngredient(updateIngredientInput: $input) { gramsPerUnit } }`,
        { input: { id: ingredientId, gramsPerUnit: 20 } },
      );
      const one = await run(
        'query ($id: ID!) { ingredient(id: $id) { name } }',
        { id: ingredientId },
      );

      expect(found.data.ingredients).toEqual([{ id: ingredientId }]);
      expect(updated.data.updateIngredient.gramsPerUnit).toBe(20);
      expect(one.data.ingredient.name).toBe(input.name);
    });
  });

  describe('recetas', () => {
    const CREATE = `mutation ($input: CreateRecipeInput!) {
      createRecipe(createRecipeInput: $input) { ${RECIPE} } }`;
    const recipe = () => ({
      name: 'Quinua dulce',
      prepTimeMinutes: 15,
      servingSize: 2,
      categoryId,
      ingredients: [{ ingredientId, quantity: 200, unit: 'GRAMS' }],
    });

    it('crea una receta con sus macros y relaciones', async () => {
      expect(codeOf(await run(CREATE, { input: recipe() }, user))).toBe(
        'FORBIDDEN',
      );

      const result = await run(CREATE, { input: recipe() });

      expect(result.data.createRecipe).toMatchObject({
        calories: 368,
        category: { name: 'Dulces' },
        ingredients: [
          { quantity: 200, unit: 'GRAMS', ingredient: { id: ingredientId } },
        ],
      });
      recipeId = result.data.createRecipe.id;
    });

    it('valida las líneas anidadas', async () => {
      const input = {
        ...recipe(),
        name: 'Otra',
        ingredients: [{ ingredientId, quantity: 0, unit: 'GRAMS' }],
      };

      expect(codeOf(await run(CREATE, { input }))).toBe('BAD_REQUEST');
    });

    it('filtra, pagina y resuelve las relaciones de varias recetas', async () => {
      const result = await run(
        `query { recipes(paginationInput: { limit: 3 }) { ${RECIPE} } }`,
        {},
        user,
      );
      const filtered = await run(
        'query ($f: RecipeFilterInput) { recipes(filterInput: $f) { id } }',
        { f: { categoryId } },
      );

      expect(result.data.recipes).toHaveLength(3);
      for (const item of result.data.recipes) {
        expect(item.ingredients.length).toBeGreaterThan(0);
      }
      expect(filtered.data.recipes).toEqual([{ id: recipeId }]);
    });

    it('las recetas de un plan también exponen categoría e ingredientes', async () => {
      await run(
        `mutation { updateMyMacros(updateMacrosInput: {
          dailyCalories: 2000, dailyProtein: 150, dailyCarbs: 200, dailyFat: 67
        }) { dailyCalories } }`,
        {},
        user,
      );

      const result = await run(
        'mutation { generateMealPlan { days { meals { recipe { category { name } ingredients { quantity } } } } } }',
        {},
        user,
      );

      const meal = result.data.generateMealPlan.days[0].meals[0];
      expect(meal.recipe.category.name).toBeDefined();
      expect(meal.recipe.ingredients.length).toBeGreaterThan(0);
    });

    it('actualiza y protege lo que está en uso', async () => {
      const updated = await run(
        `mutation ($input: UpdateRecipeInput!) { updateRecipe(updateRecipeInput: $input) { calories } }`,
        { input: { id: recipeId, servingSize: 4 } },
      );

      expect(updated.data.updateRecipe.calories).toBe(184);
      const inUse = await run(
        'mutation ($id: ID!) { removeCategory(id: $id) }',
        { id: categoryId },
      );
      expect(codeOf(inUse)).toBe('CONFLICT');
      const ingredient = await run(
        'mutation ($id: ID!) { removeIngredient(id: $id) }',
        { id: ingredientId },
      );
      expect(codeOf(ingredient)).toBe('CONFLICT');
    });

    it('elimina receta, ingrediente y categoría', async () => {
      for (const [operation, id] of [
        ['removeRecipe', recipeId],
        ['removeIngredient', ingredientId],
        ['removeCategory', categoryId],
      ]) {
        const result = await run(
          `mutation ($id: ID!) { ${operation}(id: $id) }`,
          { id },
        );
        expect(result.data[operation]).toBe(true);
      }
      const gone = await run('query ($id: ID!) { recipe(id: $id) { id } }', {
        id: recipeId,
      });
      expect(codeOf(gone)).toBe('NOT_FOUND');
    });
  });

  describe('nevera', () => {
    const ADD = `mutation ($input: AddFridgeIngredientInput!) {
      addFridgeIngredient(addFridgeIngredientInput: $input) { ingredientId name } }`;
    let ids: string[];

    beforeAll(async () => {
      const lines: { ingredientId: string }[] = await dataSource.query(
        `SELECT "ingredientId" FROM recipe_ingredients
          WHERE "recipeId" = (SELECT id FROM recipes ORDER BY name LIMIT 1)`,
      );
      ids = lines.map((line) => line.ingredientId);
    });

    it('es exclusiva del usuario regular', async () => {
      expect(codeOf(await run('query { fridge { name } }', {}, admin))).toBe(
        'FORBIDDEN',
      );
    });

    it('agrega ingredientes sin repetirlos', async () => {
      for (const id of ids)
        await run(ADD, { input: { ingredientId: id } }, user);

      const list = await run('query { fridge { ingredientId } }', {}, user);

      expect(list.data.fridge).toHaveLength(ids.length);
      expect(
        codeOf(await run(ADD, { input: { ingredientId: ids[0] } }, user)),
      ).toBe('CONFLICT');
      expect(
        codeOf(await run(ADD, { input: { ingredientId: unknownId } }, user)),
      ).toBe('NOT_FOUND');
    });

    it('sugiere recetas con lo disponible y valida el margen', async () => {
      const result = await run(
        'query { fridgeSuggestions(maxMissing: 0) { canPrepare recipe { name category { name } } } }',
        {},
        user,
      );

      expect(result.data.fridgeSuggestions.length).toBeGreaterThan(0);
      expect(result.data.fridgeSuggestions[0].canPrepare).toBe(true);
      const invalid = await run(
        'query { fridgeSuggestions(maxMissing: 9) { canPrepare } }',
        {},
        user,
      );
      expect(codeOf(invalid)).toBe('BAD_REQUEST');
    });

    it('quita un ingrediente', async () => {
      const remove =
        'mutation ($id: ID!) { removeFridgeIngredient(ingredientId: $id) }';

      expect(
        (await run(remove, { id: ids[0] }, user)).data.removeFridgeIngredient,
      ).toBe(true);
      expect(codeOf(await run(remove, { id: ids[0] }, user))).toBe('NOT_FOUND');
    });
  });
});
