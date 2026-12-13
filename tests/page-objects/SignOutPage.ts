import { expect, type Page } from '@playwright/test';

// Use the configured test server or the local Next.js server.
const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

export class SignOutPage {
  // Store the Playwright page used for testing.
  constructor(private readonly page: Page) {}

  // Navigate to the Sign Out confirmation page.
  async goto(): Promise<void> {
    await this.page.goto(`${BASE_URL}/auth/signout`);
  }

  // Verify that the Sign Out confirmation page is displayed.
  async verifyPageVisible(): Promise<void> {
    await expect(
      this.page.locator('#signout-page'),
    ).toBeVisible();

    await expect(
      this.page.getByRole('heading', { name: 'Signing Out?' }),
    ).toBeVisible();

    // Verify that the Cancel control is visible.
    await expect(
      this.page.locator('.cancel-button'),
    ).toBeVisible();

    // Verify that the Sign Out button is visible.
    await expect(
      this.page.getByRole('button', { name: 'Sign Out' }),
    ).toBeVisible();
  }

  // Cancel signing out and return to the homepage.
  async cancelSignOut(): Promise<void> {
    await this.page.locator('.cancel-button').click();

    // Verify that the user returns to the homepage.
    await expect(this.page).toHaveURL(BASE_URL + '/');
  }

  // Confirm signing out of the application.
  async confirmSignOut(): Promise<void> {
    await this.page.getByRole('button', { name: 'Sign Out' }).click();

    // Wait for authentication to redirect to the homepage.
    await expect(this.page).toHaveURL(BASE_URL + '/', {
      timeout: 15000,
    });
  }

  // Verify that the user's account menu is no longer displayed.
  async verifySignedOut(email: string): Promise<void> {
    await expect(
      this.page.getByRole('button', { name: email }),
    ).toHaveCount(0);
  }
}
