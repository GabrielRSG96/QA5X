import { test, expect } from '../../src/fixtures/test-fixtures.js';
import { buildUser } from '../../src/utils/data.js';

/**
 * E2E-1 / E2E-4 — User self-registration through the frontend.
 */
test.describe('E2E · Registration', () => {
  test('a new user can register and is taken into the app', async ({ registerPage, page }) => {
    const user = buildUser({ administrador: true });

    await registerPage.open();
    await registerPage.register(user);

    // ServeRest confirms success and routes the admin into the home area.
    await expect(registerPage.alert()).toContainText('Cadastro realizado com sucesso');
    await expect(page).toHaveURL(/\/admin\/home/);
  });

  test('the form blocks submission when required fields are empty', async ({ registerPage }) => {
    await registerPage.open();
    await registerPage.submit.click();

    // HTML5 validation keeps focus on the form: no success alert, still on the page.
    await expect(registerPage.alert()).toHaveCount(0);
    await expect(registerPage.name).toBeVisible();
  });
});
