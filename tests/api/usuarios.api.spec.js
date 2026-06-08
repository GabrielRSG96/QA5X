import { test, expect } from '../../src/fixtures/test-fixtures.js';
import { buildUser } from '../../src/utils/data.js';

/**
 * API-1 / API-4 — Users (`/usuarios`).
 * Full CRUD lifecycle plus validation and uniqueness rules.
 */
test.describe('API · Usuarios', () => {
  test('completes the full create → read → update → delete lifecycle', async ({ api }) => {
    const user = buildUser({ administrador: true });

    // CREATE
    const created = await api.createUser(user);
    expect(created.status()).toBe(201);
    const createdBody = await created.json();
    expect(createdBody).toMatchObject({ message: 'Cadastro realizado com sucesso' });
    expect(createdBody._id).toBeTruthy();
    const id = createdBody._id;

    // READ
    const fetched = await api.getUser(id);
    expect(fetched.status()).toBe(200);
    const fetchedBody = await fetched.json();
    expect(fetchedBody).toMatchObject({
      nome: user.nome,
      email: user.email,
      administrador: user.administrador,
      _id: id,
    });

    // UPDATE
    const newName = `${user.nome} (edited)`;
    const updated = await api.updateUser(id, { ...user, nome: newName });
    expect(updated.status()).toBe(200);
    expect(await updated.json()).toMatchObject({ message: 'Registro alterado com sucesso' });
    expect((await (await api.getUser(id)).json()).nome).toBe(newName);

    // DELETE
    const deleted = await api.deleteUser(id);
    expect(deleted.status()).toBe(200);
    expect(await deleted.json()).toMatchObject({ message: 'Registro excluído com sucesso' });

    // CONFIRM GONE
    const gone = await api.getUser(id);
    expect(gone.status()).toBe(400);
    expect(await gone.json()).toMatchObject({ message: 'Usuário não encontrado' });
  });

  test('rejects a malformed email with 400 and a field message', async ({ api }) => {
    const res = await api.createUser({ ...buildUser(), email: 'not-an-email' });
    expect(res.status()).toBe(400);
    expect(await res.json()).toMatchObject({ email: 'email deve ser um email válido' });
  });

  test('rejects a duplicate email with 400', async ({ api }) => {
    const user = buildUser();
    const first = await api.createUser(user);
    expect(first.status()).toBe(201);
    const firstId = (await first.json())._id;

    const duplicate = await api.createUser(user);
    expect(duplicate.status()).toBe(400);
    expect(await duplicate.json()).toMatchObject({
      message: 'Este email já está sendo usado',
    });

    await api.deleteUser(firstId);
  });
});
