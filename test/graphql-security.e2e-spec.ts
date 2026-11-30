import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { graphql, GraphqlResult } from './support/graphql.js';
import { createTestApp } from './support/test-app.js';

const LOGIN =
  'mutation ($input: LoginInput!) { login(loginInput: $input) { accessToken } }';
const UPDATE =
  'mutation ($input: UpdateUserInput!) { updateUser(updateUserInput: $input) { id isActive } }';

describe('GraphQL: seguridad', () => {
  let app: INestApplication;
  let admin: string;
  let userId: string;
  const email = 'activa@example.com';
  const password = 'password123';

  const codeOf = (result: GraphqlResult) => result.errors?.[0].extensions.code;
  const login = (who: string, secret: string) =>
    graphql(app, LOGIN, { input: { email: who, password: secret } });

  beforeAll(async () => {
    ({ app } = await createTestApp());
    await graphql(
      app,
      'mutation { runSeed { admin { created } } }',
      {},
      undefined,
      { 'x-seed-key': process.env.SEED_KEY as string },
    );
    admin = (
      await login(
        process.env.SUPERADMIN_EMAIL as string,
        process.env.SUPERADMIN_PASSWORD as string,
      )
    ).data.login.accessToken;
    userId = (
      await graphql(
        app,
        'mutation ($input: SignupInput!) { signup(signupInput: $input) { id } }',
        { input: { email, password } },
      )
    ).data.signup.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('una cuenta desactivada pierde la sesión y no puede entrar', async () => {
    const token = (await login(email, password)).data.login.accessToken;

    const updated = await graphql(
      app,
      UPDATE,
      { input: { id: userId, isActive: false } },
      admin,
    );
    expect(updated.data.updateUser.isActive).toBe(false);

    const me = await graphql(app, 'query { me { id } }', {}, token);
    expect(codeOf(me)).toBe('UNAUTHENTICATED');
    expect(codeOf(await login(email, password))).toBe('UNAUTHENTICATED');

    await graphql(
      app,
      UPDATE,
      { input: { id: userId, isActive: true } },
      admin,
    );
    expect((await login(email, password)).errors).toBeUndefined();
  });

  it('el superadmin no puede desactivarse', async () => {
    const id = (await graphql(app, 'query { me { id } }', {}, admin)).data.me
      .id;

    const result = await graphql(
      app,
      UPDATE,
      { input: { id, isActive: false } },
      admin,
    );

    expect(codeOf(result)).toBe('BAD_REQUEST');
  });

  it.each(['corta', 'diecisiete-letras'])(
    'rechaza contraseñas fuera de 8 a 16 caracteres: %s',
    async (value) => {
      const result = await graphql(
        app,
        'mutation ($input: SignupInput!) { signup(signupInput: $input) { id } }',
        { input: { email: 'otra@example.com', password: value } },
      );

      expect(codeOf(result)).toBe('BAD_REQUEST');
    },
  );

  it('rechaza consultas demasiado profundas', async () => {
    // La profundidad se valida antes que los campos
    const nested =
      'query { mealPlans { days { meals { recipe { category { a { b { c { d { e } } } } } } } } } }';

    const result = await graphql(app, nested, {}, admin);

    expect(result.errors?.map((e) => e.message)).toContain(
      'La consulta supera la profundidad máxima de 8 niveles',
    );
  });

  it.each(['users', 'categories', 'ingredients', 'recipes', 'mealPlans'])(
    'lista %s sin argumentos de paginación',
    async (name) => {
      const result = await graphql(app, `query { ${name} { id } }`, {}, admin);

      expect(result.errors).toBeUndefined();
      expect(Array.isArray(result.data[name])).toBe(true);
    },
  );

  it('admite null en los argumentos opcionales de los listados', async () => {
    const result = await graphql(
      app,
      `
        query {
          users(paginationInput: null) {
            id
          }
          categories(paginationInput: null) {
            id
          }
          ingredients(paginationInput: null) {
            id
          }
          recipes(filterInput: null, paginationInput: null) {
            id
          }
          mealPlans(paginationInput: null) {
            id
          }
        }
      `,
      {},
      admin,
    );

    expect(result.errors).toBeUndefined();
  });

  it('el superadmin cambia el rol desde updateUser', async () => {
    const result = await graphql(
      app,
      UPDATE,
      { input: { id: userId, role: 'SUPERADMIN' } },
      admin,
    );

    expect(result.errors).toBeUndefined();
  });

  it('solo en desarrollo o con orígenes permitidos envía cabeceras CORS', async () => {
    const response = await request(app.getHttpServer())
      .options('/graphql')
      .set('Origin', 'https://cliente.test')
      .set('Access-Control-Request-Method', 'POST');

    expect(response.headers['access-control-allow-origin']).toBe(
      'https://cliente.test',
    );
  });
});
