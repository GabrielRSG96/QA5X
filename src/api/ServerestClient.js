/**
 * Thin, typed wrapper around Playwright's APIRequestContext for the ServeRest API.
 *
 * Centralizing endpoints here keeps the spec files declarative and means a route
 * change only has to be fixed in one place (a small API "page object").
 *
 * @see https://serverest.dev (Swagger)
 */
export class ServerestClient {
  /** @param {import('@playwright/test').APIRequestContext} request */
  constructor(request) {
    this.request = request;
  }

  // ---- usuarios --------------------------------------------------------------

  /** @param {object} user */
  createUser(user) {
    return this.request.post('/usuarios', { data: user });
  }

  getUser(id) {
    return this.request.get(`/usuarios/${id}`);
  }

  listUsers() {
    return this.request.get('/usuarios');
  }

  updateUser(id, user) {
    return this.request.put(`/usuarios/${id}`, { data: user });
  }

  deleteUser(id) {
    return this.request.delete(`/usuarios/${id}`);
  }

  // ---- auth ------------------------------------------------------------------

  /** @param {{ email: string, password: string }} credentials */
  login(credentials) {
    return this.request.post('/login', { data: credentials });
  }

  // ---- produtos --------------------------------------------------------------

  /**
   * @param {object} product
   * @param {string} [token] Authorization bearer token; omit to test the 401 path.
   */
  createProduct(product, token) {
    return this.request.post('/produtos', {
      data: product,
      headers: token ? { Authorization: token } : {},
    });
  }

  getProduct(id) {
    return this.request.get(`/produtos/${id}`);
  }

  deleteProduct(id, token) {
    return this.request.delete(`/produtos/${id}`, {
      headers: token ? { Authorization: token } : {},
    });
  }

  // ---- helpers ---------------------------------------------------------------

  /**
   * Convenience: register a user and immediately authenticate, returning the
   * created user plus its bearer token. Used to set up state for other tests.
   * @param {object} [user]
   */
  async registerAndLogin(user) {
    const { buildUser } = await import('../utils/data.js');
    const account = user || buildUser({ administrador: true });
    const created = await this.createUser(account);
    const createdBody = await created.json();
    const auth = await this.login({ email: account.email, password: account.password });
    const authBody = await auth.json();
    return { account, id: createdBody._id, token: authBody.authorization };
  }
}
