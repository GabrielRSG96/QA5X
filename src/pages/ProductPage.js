import { BasePage } from './BasePage.js';

/**
 * Page Object for product registration (`/admin/cadastrarprodutos`) and the
 * product list (`/admin/listarprodutos`).
 */
export class ProductPage extends BasePage {
  constructor(page) {
    super(page);
    this.name = this.byTestId('nome');
    this.price = this.byTestId('preco');
    this.description = this.byTestId('descricao');
    this.quantity = this.byTestId('quantity');
    // NOTE: upstream test-id has a typo ("cadastar"), kept as-is intentionally.
    this.submit = this.byTestId('cadastarProdutos');
  }

  async open() {
    await this.goto('/admin/cadastrarprodutos');
  }

  /** @param {{ nome: string, preco: number, descricao: string, quantidade: number }} product */
  async register(product) {
    await this.name.fill(product.nome);
    await this.price.fill(String(product.preco));
    await this.description.fill(product.descricao);
    await this.quantity.fill(String(product.quantidade));
    await this.submit.click();
  }

  /** Row in the product list table matching a product name. */
  rowByName(name) {
    return this.page.getByRole('row', { name: new RegExp(escapeRegExp(name)) });
  }
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
