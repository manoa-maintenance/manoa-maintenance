import { test, expect } from './auth-utils';
import { prisma } from '../src/lib/prisma';
import { SubmitReportPage } from './page-objects/SubmitReportPage';

// Base URL for Playwright testing
const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

// Allow additional time for authentication and database operations
test.slow();

/**
 * Test that the Submit Report form displays all required fields.
 */
test('displays the report submission form', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    // Create the Submit Report Page Object
    const submitReportPage = new SubmitReportPage(page);

    // Navigate to the Submit Report page
    await submitReportPage.goto();

    // Verify that all report fields and the submit button are visible
    await submitReportPage.verifyFormVisible();
  } finally {
    // Close the browser context
    await page.context().close();
  }
});

/**
 * Test that required fields prevent an empty report submission.
 */
test('requires report details before submission', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    // Create the Submit Report Page Object
    const submitReportPage = new SubmitReportPage(page);

    // Navigate to the Submit Report page
    await submitReportPage.goto();

    // Attempt to submit an empty form
    await submitReportPage.submit();

    // Verify that the title field fails HTML validation
    const titleIsInvalid = await page.locator('#report-title').evaluate(
      (element: HTMLInputElement) => !element.validity.valid,
    );

    expect(titleIsInvalid).toBe(true);

    // Verify that the user remains on the Submit Report page
    await expect(page).toHaveURL(/\/submit\/?$/);
  } finally {
    // Close the browser context
    await page.context().close();
  }
});

/**
 * Test that users can search for campus buildings.
 */
test('can search for campus buildings', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    // Create the Submit Report Page Object
    const submitReportPage = new SubmitReportPage(page);

    // Navigate to the Submit Report page
    await submitReportPage.goto();

    // Locate the campus building search field
    const buildingSearch = page.getByPlaceholder('Search campus buildings...');

    // Verify that the search field is visible
    await expect(buildingSearch).toBeVisible();

    // Open the building dropdown
    await buildingSearch.click();

    // Verify that Hamilton Library is available
    await expect(
      page.getByRole('button', { name: 'Hamilton Library (HAM)' }),
    ).toBeVisible();

    // Search for a building that does not exist
    await buildingSearch.fill('zzzznotabuilding');

    // Verify that the search field contains the entered text
    await expect(buildingSearch).toHaveValue('zzzznotabuilding');

    // Verify that the no-results message appears
    await expect(
      page.getByText('No matching buildings found.'),
    ).toBeVisible();
  } finally {
    // Close the browser context
    await page.context().close();
  }
});

/**
 * Test that uploading a photo is optional.
 */
test('photo upload is optional', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    // Create the Submit Report Page Object
    const submitReportPage = new SubmitReportPage(page);

    // Navigate to the Submit Report page
    await submitReportPage.goto();

    // Check whether the photo upload field is required
    const photoIsRequired = await page.locator('#report-photo').evaluate(
      (element: HTMLInputElement) => element.required,
    );

    // Verify that photo uploads are optional
    expect(photoIsRequired).toBe(false);
  } finally {
    // Close the browser context
    await page.context().close();
  }
});

/**
 * Test that a signed-in user can submit a complete maintenance report.
 */
test('can submit a complete maintenance report', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  // Create the Submit Report Page Object
  const submitReportPage = new SubmitReportPage(page);

  // Generate a unique report title
  const reportTitle = `Playwright Test Report ${Date.now()}`;

  // Store the created report ID for cleanup
  let createdReportId: number | undefined;

  try {
    // Navigate to the Submit Report page
    await submitReportPage.goto();

    // Enter the report title
    await submitReportPage.enterTitle(reportTitle);

    // Search for and select Hamilton Library
    await submitReportPage.selectBuilding('Hamilton Library');

    // Enter the location details
    await submitReportPage.enterLocation('First floor near entrance');

    // Select the maintenance category
    await submitReportPage.selectCategory('WATER_FOUNTAIN');

    // Enter the report description
    await submitReportPage.enterDescription(
      'Playwright automated test for submitting a maintenance report.',
    );

    // Submit the completed report
    await submitReportPage.submit();

    // Verify that the application redirects to the report details page
    await submitReportPage.verifySuccessfulSubmission();

    // Retrieve the created report ID from the URL
    createdReportId = submitReportPage.getReportId();

    // Retrieve the saved report from PostgreSQL
    const savedReport = await prisma.maintenanceReport.findUnique({
      where: { id: createdReportId },
    });

    // Verify that the report was saved with the correct information
    expect(savedReport?.title).toBe(reportTitle);
    expect(savedReport?.owner).toBe('john@foo.com');

    // Verify that the report title appears on the details page
    await expect(page.getByText(reportTitle)).toBeVisible();
  } finally {
    // Delete the report created during testing
    if (createdReportId !== undefined) {
      await prisma.maintenanceReport.deleteMany({
        where: {
          id: createdReportId,
          title: reportTitle,
          owner: 'john@foo.com',
        },
      });
    }

    // Close the browser context
    await page.context().close();
  }
});
