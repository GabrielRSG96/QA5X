import { test, expect } from '../../src/fixtures/test-fixtures.js';
import { buildProduct } from '../../src/helpers/data.js';

test.describe('E2E · Product management', () => {
  test('admin registers a product and sees it in the product list', async ({
    loginPage,
    productPage,
    page,
    adminAccount,
  }) => {
    const product = buildProduct();

    await loginPage.open();
    await loginPage.login(adminAccount.email, adminAccount.password);
    await expect(page).toHaveURL(/\/admin\/home/);

    await productPage.open();
    await productPage.register(product);

    await expect(page).toHaveURL(/\/admin\/listarprodutos/);
    await expect(productPage.rowByName(product.nome)).toBeVisible();
  });
});
