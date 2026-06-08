import { BasePage } from './BasePage.js';

/** Page Object for `/login`. */
export class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.email = this.byTestId('email');
    this.password = this.byTestId('senha');
    this.submit = this.byTestId('entrar');
    this.registerLink = this.byTestId('cadastrar');
  }

  async open() {
    await this.goto('/login');
  }

  /** @param {string} email @param {string} password */
  async login(email, password) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
