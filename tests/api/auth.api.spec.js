import { test, expect } from '../../src/fixtures/test-fixtures.js';
import { buildUser } from '../../src/utils/data.js';

/**
 * API-2 — Authentication (`/login`).
 */
test.describe('API · Authentication', () => {
  test('issues a bearer token for valid credentials', async ({ api }) => {
    const user = buildUser();
    const created = await api.createUser(user);
    const id = (await created.json())._id;

    const res = await api.login({ email: user.email, password: user.password });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.message).toBe('Login realizado com sucesso');
    expect(body.authorization).toMatch(/^Bearer\s.+/);

    await api.deleteUser(id);
  });

  test('rejects invalid credentials with 401', async ({ api }) => {
    const user = buildUser();
    const created = await api.createUser(user);
    const id = (await created.json())._id;

    const res = await api.login({ email: user.email, password: 'wrong-password' });
    expect(res.status()).toBe(401);
    expect(await res.json()).toMatchObject({ message: 'Email e/ou senha inválidos' });

    await api.deleteUser(id);
  });
});
