import { expect, type Page } from '@playwright/test';

// Use the configured test server or the local Next.js server.
const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

export class UserPages {
  // Store the Playwright page used for testing.
  constructor(private readonly page: Page) {}

  // Navigate to the application's home page.
  async goto(): Promise<void> {
    await this.page.goto(BASE_URL);
  }

  // Verify that the regular user is signed in.
  async verifySignedIn(email: string): Promise<void> {
    await expect(
      this.page.getByRole('button', { name: email }),
    ).toBeVisible();
  }

  // Verify that the main navigation links are visible.
  async verifyNavigationLinks(): Promise<void> {
    await expect(this.page.locator('#browse-reports-nav')).toBeVisible();
    await expect(this.page.locator('#submit-report-nav')).toBeVisible();
    await expect(this.page.locator('#campus-map-nav')).toBeVisible();
    await expect(this.page.locator('#dashboard-nav')).toBeVisible();
  }

  // Navigate to Browse Reports and verify the destination.
  async navigateToBrowseReports(): Promise<void> {
    await this.page.locator('#browse-reports-nav').click();
    await expect(this.page).toHaveURL(/\/list\/?$/);
  }

  // Navigate to Campus Map and verify the destination.
  async navigateToCampusMap(): Promise<void> {
    await this.page.locator('#campus-map-nav').click();
    await expect(this.page).toHaveURL(/\/map\/?$/);
  }

  // Navigate to Submit Report and verify the destination.
  async navigateToSubmitReport(): Promise<void> {
    await this.page.locator('#submit-report-nav').click();
    await expect(this.page).toHaveURL(/\/submit\/?$/);
  }

  // Navigate to My Dashboard and verify the destination.
  async navigateToDashboard(): Promise<void> {
    await this.page.locator('#dashboard-nav').click();
    await expect(this.page).toHaveURL(/\/dashboard\/?$/);
  }
}
