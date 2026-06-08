import { test, expect } from '../../src/fixtures/test-fixtures.js';
import { buildProduct } from '../../src/utils/data.js';

/**
 * E2E-3 — An admin registers a product through the UI and finds it listed.
 */
test.describe('E2E · Product management', () => {
  test('admin registers a product and sees it in the product list', async ({
    loginPage,
    productPage,
    page,
    adminAccount,
  }) => {
    const product = buildProduct();

    // Sign in through the UI as the provisioned admin.
    await loginPage.open();
    await loginPage.login(adminAccount.email, adminAccount.password);
    await expect(page).toHaveURL(/\/admin\/home/);

    // Register the product.
    await productPage.open();
    await productPage.register(product);

    // On success ServeRest redirects to the product list (the success toast is
    // transient, so we assert on the durable outcome: the redirect + the row).
    await expect(page).toHaveURL(/\/admin\/listarprodutos/);
    await expect(productPage.rowByName(product.nome)).toBeVisible();
  });
});
