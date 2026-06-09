import { test as base, request as playwrightRequest, expect } from '@playwright/test';
import { ServerestClient } from '../helpers/ServerestClient.js';
import { LoginPage } from '../pages/LoginPage.js';
import { RegisterPage } from '../pages/RegisterPage.js';
import { AdminHomePage } from '../pages/AdminHomePage.js';
import { ProductPage } from '../pages/ProductPage.js';
import { buildUser } from '../helpers/data.js';

const API_BASE_URL = 'https://serverest.dev';

export const test = base.extend({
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

    await api.deleteUser(body._id).catch(() => {});
  },

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  adminHome: async ({ page }, use) => use(new AdminHomePage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
});

export { expect };
