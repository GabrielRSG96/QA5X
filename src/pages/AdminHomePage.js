import { BasePage } from './BasePage.js';

/** Page Object for the authenticated admin home (`/admin/home`) and its nav. */
export class AdminHomePage extends BasePage {
  constructor(page) {
    super(page);
    this.welcome = page.getByText('Bem Vindo');
    this.registerProductLink = this.byTestId('cadastrar-produtos');
    this.listProductsLink = this.byTestId('listar-produtos');
    this.listUsersLink = this.byTestId('listar-usuarios');
    this.logout = this.byTestId('logout');
  }

  async gotoRegisterProduct() {
    await this.registerProductLink.click();
  }

  async signOut() {
    await this.logout.click();
  }
}
