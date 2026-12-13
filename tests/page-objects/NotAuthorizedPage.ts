import { expect, type Page } from '@playwright/test';

// Use the configured test server or the local Next.js server.
const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

export class NotAuthorizedPage {
  // Store the Playwright page used for testing.
  constructor(private readonly page: Page) {}

  // Navigate to the Not Authorized page.
  async goto(): Promise<void> {
    await this.page.goto(`${BASE_URL}/not-authorized`);
  }

  // Verify that the Not Authorized page is displayed.
  async verifyPageVisible(): Promise<void> {
    // Verify that the main page content is visible.
    await expect(
      this.page.locator('main'),
    ).toBeVisible();

    // Verify that the authorization message is displayed.
    await expect(
      this.page.getByText('Not Authorized', { exact: true }),
    ).toBeVisible();
  }
}
