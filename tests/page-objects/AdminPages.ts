import { expect, type Page } from '@playwright/test';

// Use the configured test server or the local Next.js server.
const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

export class AdminPages {
  // Store the Playwright page used for testing.
  constructor(private readonly page: Page) {}

  // Navigate to the application's home page.
  async goto(): Promise<void> {
    await this.page.goto(BASE_URL);
  }

  // Navigate directly to the Admin page.
  async gotoAdmin(): Promise<void> {
    await this.page.goto(`${BASE_URL}/admin`);
  }

  // Verify that the administrator is signed in.
  async verifySignedIn(email: string): Promise<void> {
    await expect(
      this.page.getByRole('button', { name: email }),
    ).toBeVisible();
  }

  // Verify that the Admin navigation link is visible.
  async verifyAdminLinkVisible(): Promise<void> {
    await expect(
      this.page.locator('#admin-stuff-nav'),
    ).toBeVisible();
  }

  // Navigate to the Admin page and verify its heading.
  async navigateToAdmin(): Promise<void> {
    await this.page.locator('#admin-stuff-nav').click();

    await expect(this.page).toHaveURL(/\/admin\/?$/);

    await expect(
      this.page.getByRole('heading', { name: 'User Management' }),
    ).toBeVisible();
  }

  // Verify that the registered users table is displayed.
  async verifyUsersTable(): Promise<void> {
    await expect(
      this.page.getByRole('columnheader', { name: 'Email' }),
    ).toBeVisible();

    await expect(
      this.page.getByRole('columnheader', { name: 'Role' }),
    ).toBeVisible();

    // Verify that the administrator and regular user are listed.
    await expect(
      this.page.getByRole('cell', { name: 'admin@foo.com' }),
    ).toBeVisible();

    await expect(
      this.page.getByRole('cell', { name: 'john@foo.com' }),
    ).toBeVisible();

    // Verify that the old inventory table is not displayed.
    await expect(
      this.page.getByRole('heading', { name: 'List Stuff Admin' }),
    ).toHaveCount(0);
  }

  // Verify that regular users cannot see the Admin navigation link.
  async verifyAdminLinkHidden(): Promise<void> {
    await expect(
      this.page.locator('#admin-stuff-nav'),
    ).toHaveCount(0);
  }
}
