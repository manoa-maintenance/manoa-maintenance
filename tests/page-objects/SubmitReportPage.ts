import { expect, type Page } from '@playwright/test';

// Base URL for the application during Playwright testing
const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

/**
 * Page Object Model for the Submit Report page.
 * Contains reusable methods for interacting with the report form.
 */
export class SubmitReportPage {
  // Store the Playwright page used by this Page Object
  constructor(private readonly page: Page) {}

  /**
   * Navigate to the Submit Report page.
   */
  async goto(): Promise<void> {
    await this.page.goto(`${BASE_URL}/submit`);
  }

  /**
   * Verify that all report form fields and the submit button are visible.
   */
  async verifyFormVisible(): Promise<void> {
    // Check the report title field
    await expect(this.page.locator('#report-title')).toBeVisible();

    // Check the campus building search field
    await expect(
      this.page.getByPlaceholder('Search campus buildings...'),
    ).toBeVisible();

    // Check the location details field
    await expect(this.page.locator('#report-location')).toBeVisible();

    // Check the report category dropdown
    await expect(this.page.locator('#report-category')).toBeVisible();

    // Check the optional photo upload field
    await expect(this.page.locator('#report-photo')).toBeVisible();

    // Check the report description field
    await expect(this.page.locator('#report-description')).toBeVisible();

    // Check the Submit Report button
    await expect(
      this.page.getByRole('button', { name: 'Submit Report' }),
    ).toBeVisible();
  }

  /**
   * Enter a title into the report title field.
   */
  async enterTitle(title: string): Promise<void> {
    await this.page.locator('#report-title').fill(title);
  }

  /**
   * Search for and select a campus building.
   */
  async selectBuilding(building: string): Promise<void> {
    // Locate the campus building search field
    const search = this.page.getByPlaceholder('Search campus buildings...');

    // Open the building dropdown
    await search.click();

    // Search for the requested building
    await search.fill(building);

    // Select Hamilton Library from the results
    await this.page.getByRole('button', {
      name: 'Hamilton Library (HAM)',
    }).click();
  }

  /**
   * Enter additional location information for the report.
   */
  async enterLocation(location: string): Promise<void> {
    await this.page.locator('#report-location').fill(location);
  }

  /**
   * Select a maintenance category from the dropdown.
   */
  async selectCategory(category: string): Promise<void> {
    await this.page.locator('#report-category').selectOption(category);
  }

  /**
   * Enter a description of the maintenance issue.
   */
  async enterDescription(description: string): Promise<void> {
    await this.page.locator('#report-description').fill(description);
  }

  /**
   * Click the Submit Report button.
   */
  async submit(): Promise<void> {
    await this.page.getByRole('button', { name: 'Submit Report' }).click();
  }

  /**
   * Verify that submitting the report redirects to its details page.
   */
  async verifySuccessfulSubmission(): Promise<void> {
    await expect(this.page).toHaveURL(/\/report\/\d+\/?$/, {
      timeout: 15000,
    });
  }

  /**
   * Extract the newly created report ID from the page URL.
   */
  getReportId(): number {
    // Match the report ID from a URL such as /report/123
    const match = this.page.url().match(/\/report\/(\d+)\/?$/);

    // Throw an error if the URL does not contain a valid report ID
    if (!match) {
      throw new Error('Unable to determine the submitted report ID.');
    }

    // Convert the report ID from a string to a number
    return Number(match[1]);
  }
}
