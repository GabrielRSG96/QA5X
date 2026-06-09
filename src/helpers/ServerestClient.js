export class ServerestClient {
  constructor(request) {
    this.request = request;
  }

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

  login(credentials) {
    return this.request.post('/login', { data: credentials });
  }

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

  async registerAndLogin(user) {
    const { buildUser } = await import('./data.js');
    const account = user || buildUser({ administrador: true });
    const created = await this.createUser(account);
    const createdBody = await created.json();
    const auth = await this.login({ email: account.email, password: account.password });
    const authBody = await auth.json();
    return { account, id: createdBody._id, token: authBody.authorization };
  }
}
