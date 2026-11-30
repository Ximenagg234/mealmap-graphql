import { INestApplication } from '@nestjs/common';
import { graphql, GraphqlResult } from './support/graphql.js';
import { createTestApp } from './support/test-app.js';

const FIELDS = 'id email role';
const USERS = `query ($page: PaginationInput) { users(paginationInput: $page) { ${FIELDS} } }`;
const USER = `query ($id: ID!) { user(id: $id) { ${FIELDS} } }`;
const CREATE = `mutation ($input: CreateUserInput!) { createUser(createUserInput: $input) { ${FIELDS} } }`;
const UPDATE = `mutation ($input: UpdateUserInput!) { updateUser(updateUserInput: $input) { ${FIELDS} } }`;
const ROLE = `mutation ($id: ID!, $role: ValidRoles!) { updateUserRole(id: $id, role: $role) { ${FIELDS} } }`;
const REMOVE = 'mutation ($id: ID!) { removeUser(id: $id) }';

describe('GraphQL: usuarios', () => {
  let app: INestApplication;
  let admin: string;
  let adminId: string;
  let regular: string;
  let createdId: string;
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
    adminId = (await graphql(app, 'query { me { id } }', {}, admin)).data.me.id;
    await graphql(
      app,
      'mutation ($input: SignupInput!) { signup(signupInput: $input) { id } }',
      { input: { email: 'regular@example.com', password } },
    );
    regular = await tokenOf('regular@example.com');
  });

  afterAll(async () => {
    await app.close();
  });

  it('solo el superadmin crea usuarios', async () => {
    const input = { email: 'Nueva@Example.com', password };

    expect(codeOf(await graphql(app, CREATE, { input }, regular))).toBe(
      'FORBIDDEN',
    );
    const result = await graphql(app, CREATE, { input }, admin);

    expect(result.data.createUser).toMatchObject({
      email: 'nueva@example.com',
      role: 'USER',
    });
    createdId = result.data.createUser.id;
  });

  it('no permite repetir el email', async () => {
    const result = await graphql(
      app,
      CREATE,
      { input: { email: 'nueva@example.com', password } },
      admin,
    );

    expect(codeOf(result)).toBe('CONFLICT');
  });

  it('cualquier usuario autenticado lista con paginación', async () => {
    expect(codeOf(await graphql(app, USERS))).toBe('UNAUTHENTICATED');

    const all = await graphql(app, USERS, {}, regular);
    const page = await graphql(
      app,
      USERS,
      { page: { limit: 1, skip: 1 } },
      regular,
    );

    expect(all.data.users).toHaveLength(3);
    expect(page.data.users).toEqual([all.data.users[1]]);
  });

  it('valida los límites de la paginación', async () => {
    const result = await graphql(app, USERS, { page: { limit: 500 } }, regular);

    expect(codeOf(result)).toBe('BAD_REQUEST');
  });

  it('consulta un usuario y distingue id inválido de inexistente', async () => {
    const found = await graphql(app, USER, { id: createdId }, regular);

    expect(found.data.user.email).toBe('nueva@example.com');
    expect(codeOf(await graphql(app, USER, { id: unknownId }, regular))).toBe(
      'NOT_FOUND',
    );
    expect(codeOf(await graphql(app, USER, { id: 'abc' }, regular))).toBe(
      'BAD_REQUEST',
    );
  });

  it('el superadmin modifica email y contraseña sin tocar el rol', async () => {
    const input = {
      id: createdId,
      email: 'cambiada@example.com',
      password: 'otraClave123',
    };

    expect(codeOf(await graphql(app, UPDATE, { input }, regular))).toBe(
      'FORBIDDEN',
    );
    const result = await graphql(app, UPDATE, { input }, admin);

    expect(result.data.updateUser).toMatchObject({
      email: input.email,
      role: 'USER',
    });
    await expect(tokenOf(input.email, input.password)).resolves.toBeDefined();
  });

  it('una actualización sin cambios devuelve el usuario', async () => {
    const result = await graphql(
      app,
      UPDATE,
      { input: { id: createdId } },
      admin,
    );

    expect(result.data.updateUser.id).toBe(createdId);
  });

  it('no permite tomar el email de otra cuenta', async () => {
    const input = { id: createdId, email: 'regular@example.com' };

    expect(codeOf(await graphql(app, UPDATE, { input }, admin))).toBe(
      'CONFLICT',
    );
  });

  it('un cambio de rol aplica sin volver a iniciar sesión', async () => {
    const token = await tokenOf('cambiada@example.com', 'otraClave123');
    const input = { email: 'tercera@example.com', password };
    expect(codeOf(await graphql(app, CREATE, { input }, token))).toBe(
      'FORBIDDEN',
    );

    await graphql(app, ROLE, { id: createdId, role: 'SUPERADMIN' }, admin);

    expect(
      (await graphql(app, CREATE, { input }, token)).data.createUser,
    ).toBeDefined();
  });

  it('el superadmin no puede quitarse el rol ni borrarse', async () => {
    const demote = await graphql(
      app,
      UPDATE,
      { input: { id: adminId, role: 'USER' } },
      admin,
    );

    expect(codeOf(demote)).toBe('BAD_REQUEST');
    expect(
      codeOf(await graphql(app, ROLE, { id: adminId, role: 'USER' }, admin)),
    ).toBe('BAD_REQUEST');
    expect(codeOf(await graphql(app, REMOVE, { id: adminId }, admin))).toBe(
      'BAD_REQUEST',
    );
  });

  it('elimina un usuario y su token deja de servir', async () => {
    const token = await tokenOf('cambiada@example.com', 'otraClave123');
    expect(codeOf(await graphql(app, REMOVE, { id: createdId }, regular))).toBe(
      'FORBIDDEN',
    );

    const result = await graphql(app, REMOVE, { id: createdId }, admin);

    expect(result.data.removeUser).toBe(true);
    expect(codeOf(await graphql(app, USERS, {}, token))).toBe(
      'UNAUTHENTICATED',
    );
    expect(codeOf(await graphql(app, REMOVE, { id: createdId }, admin))).toBe(
      'NOT_FOUND',
    );
  });

  it('cada usuario actualiza sus metas de macros', async () => {
    const result = await graphql(
      app,
      `
        mutation {
          updateMyMacros(updateMacrosInput: { dailyCalories: 2000 }) {
            dailyCalories
            dailyProtein
          }
        }
      `,
      {},
      regular,
    );

    expect(result.data.updateMyMacros).toEqual({
      dailyCalories: 2000,
      dailyProtein: null,
    });
  });
});
