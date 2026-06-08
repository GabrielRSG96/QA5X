import { BasePage } from './BasePage.js';

/** Page Object for `/cadastrarusuarios`. */
export class RegisterPage extends BasePage {
  constructor(page) {
    super(page);
    this.name = this.byTestId('nome');
    this.email = this.byTestId('email');
    this.password = this.byTestId('password');
    this.adminCheckbox = this.byTestId('checkbox');
    this.submit = this.byTestId('cadastrar');
  }

  async open() {
    await this.goto('/cadastrarusuarios');
  }

  /**
   * @param {{ nome: string, email: string, password: string, administrador?: string }} user
   */
  async register(user) {
    await this.name.fill(user.nome);
    await this.email.fill(user.email);
    await this.password.fill(user.password);
    if (user.administrador === 'true') await this.adminCheckbox.check();
    await this.submit.click();
  }
}
