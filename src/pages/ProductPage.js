import { BasePage } from './BasePage.js';
import { productSelectors } from '../selectors/product.selectors.js';
import { escapeRegExp } from '../helpers/text.js';

export class ProductPage extends BasePage {
  constructor(page) {
    super(page);
    this.name = this.byTestId(productSelectors.name);
    this.price = this.byTestId(productSelectors.price);
    this.description = this.byTestId(productSelectors.description);
    this.quantity = this.byTestId(productSelectors.quantity);
    this.submit = this.byTestId(productSelectors.submit);
  }

  async open() {
    await this.goto('/admin/cadastrarprodutos');
  }

  async register(product) {
    await this.name.fill(product.nome);
    await this.price.fill(String(product.preco));
    await this.description.fill(product.descricao);
    await this.quantity.fill(String(product.quantidade));
    await this.submit.click();
  }

  rowByName(name) {
    return this.page.getByRole('row', { name: new RegExp(escapeRegExp(name)) });
  }
}
