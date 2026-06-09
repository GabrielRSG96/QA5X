import { test, expect } from '../../src/fixtures/test-fixtures.js';

test.describe('E2E · Login', () => {
  test('an existing admin can log in successfully', async ({ loginPage, adminHome, page, adminAccount }) => {
    await loginPage.open();
    await loginPage.login(adminAccount.email, adminAccount.password);

    await expect(page).toHaveURL(/\/admin\/home/);
    await expect(adminHome.welcome).toBeVisible();
    await expect(adminHome.logout).toBeVisible();
  });

  test('invalid credentials are rejected and the user stays on /login', async ({ loginPage, page, adminAccount }) => {
    await loginPage.open();
    await loginPage.login(adminAccount.email, 'definitely-wrong');

    await expect(loginPage.alert()).toContainText('Email e/ou senha inválidos');
    await expect(page).toHaveURL(/\/login/);
  });
});
