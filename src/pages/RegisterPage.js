import { BasePage } from './BasePage.js';
import { registerSelectors } from '../selectors/register.selectors.js';

export class RegisterPage extends BasePage {
  constructor(page) {
    super(page);
    this.name = this.byTestId(registerSelectors.name);
    this.email = this.byTestId(registerSelectors.email);
    this.password = this.byTestId(registerSelectors.password);
    this.adminCheckbox = this.byTestId(registerSelectors.adminCheckbox);
    this.submit = this.byTestId(registerSelectors.submit);
  }

  async open() {
    await this.goto('/cadastrarusuarios');
  }

  async register(user) {
    await this.name.fill(user.nome);
    await this.email.fill(user.email);
    await this.password.fill(user.password);
    if (user.administrador === 'true') await this.adminCheckbox.check();
    await this.submit.click();
  }
}
