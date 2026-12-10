import { test, expect } from './auth-utils';
import { prisma } from '../src/lib/prisma';

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

test.slow();

// Test that the Submit Report form displays all required fields
test('displays the report submission form', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  // Open the Submit Report page
  await page.goto(`${BASE_URL}/submit`);

  // Verify that all report fields are displayed
  await expect(page.locator('#report-title')).toBeVisible();
  await expect(page.getByPlaceholder('Search campus buildings...')).toBeVisible();
  await expect(page.locator('#report-location')).toBeVisible();
  await expect(page.locator('#report-category')).toBeVisible();
  await expect(page.locator('#report-photo')).toBeVisible();
  await expect(page.locator('#report-description')).toBeVisible();

  // Verify that the submit button is displayed
  await expect(
    page.getByRole('button', { name: 'Submit Report' }),
  ).toBeVisible();

  // Close the browser context
  await page.context().close();
});

// Test that required fields prevent an empty submission
test('requires report details before submission', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  // Open the Submit Report page
  await page.goto(`${BASE_URL}/submit`);

  // Attempt to submit an empty form
  await page.getByRole('button', { name: 'Submit Report' }).click();

  // Verify that the title field fails HTML validation
  const titleIsInvalid = await page.locator('#report-title').evaluate(
    (element: HTMLInputElement) => !element.validity.valid,
  );

  expect(titleIsInvalid).toBe(true);

  // Verify that the user remains on the Submit Report page
  await expect(page).toHaveURL(/\/submit\/?$/);

  // Close the browser context
  await page.context().close();
});

// Test that users can search for campus buildings
test('can search for campus buildings', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  // Open the Submit Report page
  await page.goto(`${BASE_URL}/submit`);

  // Locate the campus building search field
  const buildingSearch = page.getByPlaceholder('Search campus buildings...');

  // Verify that the search field is displayed
  await expect(buildingSearch).toBeVisible();

  // Open the building dropdown
  await buildingSearch.click();

  // Verify that the dropdown displays a campus building
  await expect(
    page.getByRole('button', { name: 'Hamilton Library (HAM)' }),
  ).toBeVisible();

  // Search for a building that does not exist
  await buildingSearch.fill('zzzznotabuilding');

  // Verify that the search field contains the entered text
  await expect(buildingSearch).toHaveValue('zzzznotabuilding');

  // Verify that the dropdown displays the no-results message
  await expect(
    page.getByText('No matching buildings found.'),
  ).toBeVisible();

  // Close the browser context
  await page.context().close();
});

// Test that uploading a photo is optional
test('photo upload is optional', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  // Open the Submit Report page
  await page.goto(`${BASE_URL}/submit`);

  // Check whether the photo field is required
  const photoIsRequired = await page.locator('#report-photo').evaluate(
    (element: HTMLInputElement) => element.required,
  );

  // Verify that the photo field is optional
  expect(photoIsRequired).toBe(false);

  // Close the browser context
  await page.context().close();
});

// Test that a signed-in user can submit a complete maintenance report
test('can submit a complete maintenance report', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  // Generate a unique report title
  const reportTitle = `Playwright Test Report ${Date.now()}`;
  let createdReportId: number | undefined;

  try {
    // Open the Submit Report page
    await page.goto(`${BASE_URL}/submit`);

    // Enter the report title
    await page.locator('#report-title').fill(reportTitle);

    // Locate the campus building search field
    const buildingSearch = page.getByPlaceholder('Search campus buildings...');

    // Open the campus building dropdown
    await buildingSearch.click();

    // Verify that Hamilton Library is available
    await expect(
      page.getByRole('button', { name: 'Hamilton Library (HAM)' }),
    ).toBeVisible();

    // Search for Hamilton Library
    await buildingSearch.fill('Hamilton Library');

    // Select Hamilton Library from the dropdown
    await page.getByRole('button', {
      name: 'Hamilton Library (HAM)',
    }).click();

    // Enter the location details
    await page.locator('#report-location').fill('First floor near entrance');

    // Select the report category
    await page.locator('#report-category').selectOption('WATER_FOUNTAIN');

    // Enter the report description
    await page.locator('#report-description').fill(
      'Playwright automated test for submitting a maintenance report.',
    );

    // Submit the completed report
    await page.getByRole('button', { name: 'Submit Report' }).click();

    // Verify that the application redirects to the report details page
    await expect(page).toHaveURL(/\/report\/\d+\/?$/, {
      timeout: 15000,
    });

    // Extract the created report ID from the URL
    const match = page.url().match(/\/report\/(\d+)\/?$/);
    expect(match).not.toBeNull();

    createdReportId = Number(match![1]);

    // Retrieve the report from PostgreSQL
    const savedReport = await prisma.maintenanceReport.findUnique({
      where: { id: createdReportId },
    });

    // Verify that the report was saved with the correct information
    expect(savedReport?.title).toBe(reportTitle);
    expect(savedReport?.owner).toBe('john@foo.com');

    // Verify that the report title appears on the details page
    await expect(page.getByText(reportTitle)).toBeVisible();
  } finally {
    // Delete the report created by this test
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
