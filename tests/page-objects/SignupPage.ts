import { expect, type Page } from '@playwright/test';

// Use the configured test server or the local Next.js server.
const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

export class SignupPage {
  // Store the Playwright page used by this Page Object.
  constructor(private readonly page: Page) {}

  // Navigate to the signup page.
  async goto(): Promise<void> {
    await this.page.goto(`${BASE_URL}/auth/signup`);
  }

  // Enter the user's email address.
  async enterEmail(email: string): Promise<void> {
    await this.page.locator('#signupEmail').fill(email);
  }

  // Enter the user's password.
  async enterPassword(password: string): Promise<void> {
    await this.page.locator('#signupPassword').fill(password);
  }

  // Enter the password confirmation.
  async confirmPassword(password: string): Promise<void> {
    await this.page.locator('#signupConfirmPassword').fill(password);
  }

  // Submit the registration form.
  async submit(): Promise<void> {
    await this.page.getByRole('button', { name: 'Create Account' }).click();
  }

  // Fill in all registration fields and submit the form.
  async register(email: string, password: string): Promise<void> {
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.confirmPassword(password);
    await this.submit();
  }

  // Verify successful registration redirects to the dashboard.
  async verifySuccessfulSignup(email: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/dashboard\/?$/);
    await expect(
      this.page.getByRole('button', { name: email }),
    ).toBeVisible();
  }

  // Verify duplicate email registration displays an error.
  async verifyDuplicateEmailError(): Promise<void> {
    await expect(
      this.page.getByText('Unable to create your account. Please try again.'),
    ).toBeVisible();

    // The user should remain on the signup page.
    await expect(this.page).toHaveURL(/\/auth\/signup\/?$/);
  }
}
