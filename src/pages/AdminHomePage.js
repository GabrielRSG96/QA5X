import { BasePage } from './BasePage.js';
import { adminHomeSelectors } from '../selectors/adminHome.selectors.js';

export class AdminHomePage extends BasePage {
  constructor(page) {
    super(page);
    this.welcome = page.getByText(adminHomeSelectors.welcomeText);
    this.registerProductLink = this.byTestId(adminHomeSelectors.registerProduct);
    this.listProductsLink = this.byTestId(adminHomeSelectors.listProducts);
    this.listUsersLink = this.byTestId(adminHomeSelectors.listUsers);
    this.logout = this.byTestId(adminHomeSelectors.logout);
  }

  async gotoRegisterProduct() {
    await this.registerProductLink.click();
  }

  async signOut() {
    await this.logout.click();
  }
}
