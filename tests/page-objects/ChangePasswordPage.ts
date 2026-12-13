import { expect, type Page } from '@playwright/test';

// Use the configured test server or the local Next.js server.
const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

export class ChangePasswordPage {
  // Store the Playwright page used for testing.
  constructor(private readonly page: Page) {}

  // Navigate to the Change Password page.
  async goto(): Promise<void> {
    await this.page.goto(`${BASE_URL}/auth/change-password`);
  }

  // Verify that the Change Password form is displayed.
  async verifyFormVisible(): Promise<void> {
    await expect(
      this.page.getByRole('heading', {
        name: 'Change Password',
        exact: true,
      }),
    ).toBeVisible();

    await expect(
      this.page.getByRole('heading', {
        name: 'Update Your Password',
      }),
    ).toBeVisible();

    // Verify that all three password inputs are visible.
    await expect(
      this.page.locator('input[name="oldpassword"]'),
    ).toBeVisible();

    await expect(
      this.page.locator('input[name="password"]'),
    ).toBeVisible();

    await expect(
      this.page.locator('input[name="confirmPassword"]'),
    ).toBeVisible();

    // Verify that both form buttons are visible.
    await expect(
      this.page.getByRole('button', {
        name: 'Change Password',
      }),
    ).toBeVisible();

    await expect(
      this.page.getByRole('button', {
        name: 'Reset',
      }),
    ).toBeVisible();
  }

  // Enter the current password.
  async enterOldPassword(password: string): Promise<void> {
    await this.page.locator('input[name="oldpassword"]').fill(password);
  }

  // Enter the new password.
  async enterNewPassword(password: string): Promise<void> {
    await this.page.locator('input[name="password"]').fill(password);
  }

  // Confirm the new password.
  async confirmNewPassword(password: string): Promise<void> {
    await this.page.locator('input[name="confirmPassword"]').fill(password);
  }

  // Fill all password fields with valid inputs.
  async fillValidForm(
    oldPassword: string,
    newPassword: string,
  ): Promise<void> {
    await this.enterOldPassword(oldPassword);
    await this.enterNewPassword(newPassword);
    await this.confirmNewPassword(newPassword);
  }

  // Verify that the form contains the expected values.
  async verifyFormValues(
    oldPassword: string,
    newPassword: string,
  ): Promise<void> {
    await expect(
      this.page.locator('input[name="oldpassword"]'),
    ).toHaveValue(oldPassword);

    await expect(
      this.page.locator('input[name="password"]'),
    ).toHaveValue(newPassword);

    await expect(
      this.page.locator('input[name="confirmPassword"]'),
    ).toHaveValue(newPassword);
  }

  // Reset the form without changing the account password.
  async resetForm(): Promise<void> {
    await this.page.getByRole('button', { name: 'Reset' }).click();

    // Verify that all password fields are cleared.
    await expect(
      this.page.locator('input[name="oldpassword"]'),
    ).toHaveValue('');

    await expect(
      this.page.locator('input[name="password"]'),
    ).toHaveValue('');

    await expect(
      this.page.locator('input[name="confirmPassword"]'),
    ).toHaveValue('');
  }
}
