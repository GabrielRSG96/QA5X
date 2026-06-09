export class BasePage {
  constructor(page) {
    this.page = page;
  }

  byTestId(id) {
    return this.page.getByTestId(id);
  }

  async goto(path) {
    await this.page.goto(path);
  }

  alert() {
    return this.page.locator('.alert');
  }
}
