import { INestApplication } from '@nestjs/common';
import { generate } from 'otplib';
import { graphql } from './support/graphql.js';
import { createTestApp } from './support/test-app.js';

const SIGNUP = `mutation ($input: SignupInput!) {
  signup(signupInput: $input) { id email role twoFAEnabled }
}`;
const LOGIN = `mutation ($input: LoginInput!) { login(loginInput: $input) { accessToken } }`;
const ME = `query { me { email role twoFAEnabled } }`;

describe('GraphQL: autenticación', () => {
  let app: INestApplication;
  const credentials = { email: 'ana@example.com', password: 'password123' };

  const login = (input: Record<string, string> = credentials) =>
    graphql(app, LOGIN, { input });
  const tokenOf = async () => (await login()).data.login.accessToken as string;
  const codeOf = (result: Awaited<ReturnType<typeof graphql>>) =>
    result.errors?.[0].extensions.code;

  beforeAll(async () => {
    ({ app } = await createTestApp());
  });

  afterAll(async () => {
    await app.close();
  });

  it('signup crea un usuario regular con el email normalizado', async () => {
    const result = await graphql(app, SIGNUP, {
      input: { email: ' Ana@Example.com', password: credentials.password },
    });

    expect(result.data.signup).toMatchObject({
      email: credentials.email,
      role: 'USER',
      twoFAEnabled: false,
    });
  });

  it('el esquema no expone la contraseña', async () => {
    const result = await graphql(app, 'query { me { password } }');

    expect(codeOf(result)).toBe('GRAPHQL_VALIDATION_FAILED');
  });

  it('signup rechaza un email repetido', async () => {
    const result = await graphql(app, SIGNUP, { input: credentials });

    expect(codeOf(result)).toBe('CONFLICT');
  });

  it('signup valida la entrada y detalla cada problema', async () => {
    const result = await graphql(app, SIGNUP, {
      input: { email: 'no', password: '1' },
    });

    expect(codeOf(result)).toBe('BAD_REQUEST');
    expect(result.errors?.[0].extensions.details).toHaveLength(2);
  });

  it('login responde igual ante email o contraseña incorrectos', async () => {
    const wrongPassword = await login({
      ...credentials,
      password: 'incorrecta1',
    });
    const wrongEmail = await login({
      ...credentials,
      email: 'otra@example.com',
    });

    expect(codeOf(wrongPassword)).toBe('UNAUTHENTICATED');
    expect(wrongPassword.errors?.[0].message).toBe(
      wrongEmail.errors?.[0].message,
    );
  });

  it('me exige un token válido', async () => {
    expect(codeOf(await graphql(app, ME))).toBe('UNAUTHENTICATED');
    expect(codeOf(await graphql(app, ME, {}, 'token-falso'))).toBe(
      'UNAUTHENTICATED',
    );

    const result = await graphql(app, ME, {}, await tokenOf());
    expect(result.data.me.email).toBe(credentials.email);
  });

  it('logout invalida el token', async () => {
    const token = await tokenOf();

    const result = await graphql(app, 'mutation { logout }', {}, token);

    expect(result.data.logout).toBe(true);
    expect(codeOf(await graphql(app, ME, {}, token))).toBe('UNAUTHENTICATED');
  });

  it('activa el 2FA y desde entonces el login exige el código', async () => {
    const token = await tokenOf();
    const setup = await graphql(
      app,
      'mutation { enableTwoFactor { secret qrCode } }',
      {},
      token,
    );
    const { secret } = setup.data.enableTwoFactor;

    const verified = await graphql(
      app,
      'mutation ($input: VerifyTwoFactorInput!) { verifyTwoFactor(verifyTwoFactorInput: $input) }',
      { input: { code: await generate({ secret }) } },
      token,
    );

    expect(verified.data.verifyTwoFactor).toBe(true);
    expect(codeOf(await login())).toBe('UNAUTHENTICATED');
    const withCode = await login({
      ...credentials,
      totpCode: await generate({ secret }),
    });
    expect(withCode.data.login.accessToken).toBeDefined();
  });
});
