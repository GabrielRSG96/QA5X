/**
 * Base class shared by all Page Objects. Holds the Playwright `page` and small
 * conveniences (testid locator, ServeRest alert reader).
 */
export class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  /** Shorthand for the data-testid attribute selector ServeRest uses everywhere. */
  byTestId(id) {
    return this.page.getByTestId(id);
  }

  async goto(path) {
    await this.page.goto(path);
  }

  /**
   * ServeRest surfaces success/error feedback in a Bootstrap `.alert` box.
   * Returns the trimmed alert text once it is visible.
   */
  alert() {
    return this.page.locator('.alert');
  }
}
