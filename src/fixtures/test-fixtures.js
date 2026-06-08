import { test as base, request as playwrightRequest, expect } from '@playwright/test';
import { ServerestClient } from '../api/ServerestClient.js';
import { LoginPage } from '../pages/LoginPage.js';
import { RegisterPage } from '../pages/RegisterPage.js';
import { AdminHomePage } from '../pages/AdminHomePage.js';
import { ProductPage } from '../pages/ProductPage.js';
import { buildUser } from '../utils/data.js';

const API_BASE_URL = 'https://serverest.dev';

/**
 * Project-wide custom fixtures.
 *
 * - `api`         → ServerestClient bound to a request context that always
 *                   targets the API host (works inside both the api and e2e
 *                   projects, regardless of the project baseURL).
 * - `adminAccount`→ a freshly registered admin user + bearer token, created via
 *                   the API so UI specs don't waste steps on setup. Auto-cleaned.
 * - page objects  → loginPage, registerPage, adminHome, productPage.
 */
export const test = base.extend({
  // Dedicated API request context pinned to the API host.
  apiRequest: async ({}, use) => {
    const ctx = await playwrightRequest.newContext({
      baseURL: API_BASE_URL,
      extraHTTPHeaders: { 'Content-Type': 'application/json' },
    });
    await use(ctx);
    await ctx.dispose();
  },

  api: async ({ apiRequest }, use) => {
    await use(new ServerestClient(apiRequest));
  },

  adminAccount: async ({ api }, use) => {
    const account = buildUser({ administrador: true });
    const res = await api.createUser(account);
    const body = await res.json();
    const auth = await api.login({ email: account.email, password: account.password });
    const authBody = await auth.json();

    await use({ ...account, _id: body._id, token: authBody.authorization });

    // Cleanup: remove the user so the dataset stays tidy across runs.
    await api.deleteUser(body._id).catch(() => {});
  },

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  adminHome: async ({ page }, use) => use(new AdminHomePage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
});

export { expect };
