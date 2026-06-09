import { BasePage } from './BasePage.js';
import { loginSelectors } from '../selectors/login.selectors.js';

export class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.email = this.byTestId(loginSelectors.email);
    this.password = this.byTestId(loginSelectors.password);
    this.submit = this.byTestId(loginSelectors.submit);
    this.registerLink = this.byTestId(loginSelectors.registerLink);
  }

  async open() {
    await this.goto('/login');
  }

  async login(email, password) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
