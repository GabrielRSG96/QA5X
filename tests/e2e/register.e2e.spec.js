import { test, expect } from '../../src/fixtures/test-fixtures.js';
import { buildUser } from '../../src/helpers/data.js';

test.describe('E2E · Registration', () => {
  test('a new user can register and is taken into the app', async ({ registerPage, page }) => {
    const user = buildUser({ administrador: true });

    await registerPage.open();
    await registerPage.register(user);

    await expect(registerPage.alert()).toContainText('Cadastro realizado com sucesso');
    await expect(page).toHaveURL(/\/admin\/home/);
  });

  test('the form blocks submission when required fields are empty', async ({ registerPage }) => {
    await registerPage.open();
    await registerPage.submit.click();

    await expect(registerPage.alert()).toHaveCount(0);
    await expect(registerPage.name).toBeVisible();
  });
});
