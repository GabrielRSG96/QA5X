import { test, expect } from '../../src/fixtures/test-fixtures.js';
import { buildProduct } from '../../src/utils/data.js';

/**
 * API-3 / API-4 — Products (`/produtos`).
 * Products are admin-protected: writes require a valid bearer token.
 */
test.describe('API · Produtos', () => {
  test('blocks product creation without an auth token (401)', async ({ api }) => {
    const res = await api.createProduct(buildProduct()); // no token
    expect(res.status()).toBe(401);
    expect((await res.json()).message).toContain('Token de acesso ausente');
  });

  test('creates and reads a product with a valid admin token', async ({ api, adminAccount }) => {
    const product = buildProduct();

    const created = await api.createProduct(product, adminAccount.token);
    expect(created.status()).toBe(201);
    const createdBody = await created.json();
    expect(createdBody.message).toBe('Cadastro realizado com sucesso');
    const id = createdBody._id;

    const fetched = await api.getProduct(id);
    expect(fetched.status()).toBe(200);
    expect(await fetched.json()).toMatchObject({
      nome: product.nome,
      preco: product.preco,
      descricao: product.descricao,
      quantidade: product.quantidade,
    });

    await api.deleteProduct(id, adminAccount.token);
  });

  test('rejects a duplicate product name with 400', async ({ api, adminAccount }) => {
    const product = buildProduct();

    const first = await api.createProduct(product, adminAccount.token);
    expect(first.status()).toBe(201);
    const id = (await first.json())._id;

    const duplicate = await api.createProduct(product, adminAccount.token);
    expect(duplicate.status()).toBe(400);
    expect(await duplicate.json()).toMatchObject({
      message: 'Já existe produto com esse nome',
    });

    await api.deleteProduct(id, adminAccount.token);
  });
});
