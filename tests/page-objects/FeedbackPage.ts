import { expect, type Page } from '@playwright/test';

export class FeedbackPage {
  // Store the Playwright page used for testing.
  constructor(private readonly page: Page) {}

  // Open the feedback page and wait for the form.
  async goto(): Promise<void> {
    await this.page.goto('/feedback');
    await expect(this.page.getByLabel('Your Feedback')).toBeVisible();
  }

  // Verify that the feedback form and its fields are visible.
  async verifyFormVisible(): Promise<void> {
    await expect(
      this.page.getByText('Help us improve our website.'),
    ).toBeVisible();

    await expect(this.page.getByLabel('Name (Optional)')).toBeVisible();
    await expect(this.page.getByLabel('Email Address (Optional)')).toBeVisible();
    await expect(this.page.getByLabel('Your Feedback')).toBeVisible();

    await expect(
      this.page.getByRole('button', { name: 'Submit Feedback' }),
    ).toBeVisible();
  }

  // Enter feedback and wait for React to update the character counter.
  async enterFeedback(text: string): Promise<void> {
    const feedbackField = this.page.getByLabel('Your Feedback');
    const counterText = `${text.length}/2000 characters`;

    // Retry until the character counter matches the entered text.
    // This handles cases where WebKit types before React finishes loading.
    await expect(async () => {
      await feedbackField.fill('');
      await feedbackField.fill(text);

      await expect(
        this.page.getByText(counterText),
      ).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 15000 });
  }

  // Clear the feedback message.
  async clearFeedback(): Promise<void> {
    await this.page.getByLabel('Your Feedback').clear();

    await expect(
      this.page.getByText('0/2000 characters'),
    ).toBeVisible();
  }

  // Verify that the submit button is disabled.
  async verifySubmitDisabled(): Promise<void> {
    await expect(
      this.page.getByRole('button', { name: 'Submit Feedback' }),
    ).toBeDisabled();
  }

  // Verify that the submit button is enabled.
  async verifySubmitEnabled(): Promise<void> {
    await expect(
      this.page.getByRole('button', { name: 'Submit Feedback' }),
    ).toBeEnabled();
  }

  // Verify that name and email are optional fields.
  async verifyOptionalFields(): Promise<void> {
    await expect(
      this.page.getByLabel('Name (Optional)'),
    ).not.toHaveAttribute('required');

    await expect(
      this.page.getByLabel('Email Address (Optional)'),
    ).not.toHaveAttribute('required');
  }

  // Verify that the project page link opens the correct website.
  async verifyProjectLink(): Promise<void> {
    const projectLink = this.page.getByRole('link', {
      name: 'project page',
    });

    await expect(projectLink).toHaveAttribute(
      'href',
      'https://manoa-maintenance.github.io/',
    );

    await expect(projectLink).toHaveAttribute('target', '_blank');
  }
}
