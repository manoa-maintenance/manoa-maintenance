import { test, expect } from './auth-utils';

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

test.slow();

// Test that a regular user can sign in
test('can authenticate a regular user', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  // Open the home page
  await page.goto(BASE_URL);

  // Verify that the user is signed in
  await expect(
    page.getByRole('button', { name: 'john@foo.com' }),
  ).toBeVisible();

  // Verify that the main navigation links are displayed
  await expect(page.locator('#browse-reports-nav')).toBeVisible();
  await expect(page.locator('#submit-report-nav')).toBeVisible();
  await expect(page.locator('#campus-map-nav')).toBeVisible();
  await expect(page.locator('#dashboard-nav')).toBeVisible();

  // Close the browser context
  await page.context().close();
});

// Test that users can navigate to Browse Reports
test('can navigate to Browse Reports', async ({ page }) => {
  // Open the home page
  await page.goto(BASE_URL);

  // Navigate to Browse Reports
  await page.locator('#browse-reports-nav').click();

  // Verify that the correct page is displayed
  await expect(page).toHaveURL(/\/list\/?$/);
});

// Test that users can navigate to Campus Map
test('can navigate to Campus Map', async ({ page }) => {
  // Open the home page
  await page.goto(BASE_URL);

  // Navigate to Campus Map
  await page.locator('#campus-map-nav').click();

  // Verify that the correct page is displayed
  await expect(page).toHaveURL(/\/map\/?$/);
});

// Test that signed-in users can navigate to Submit Report
test('can navigate to Submit Report', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  // Navigate to Submit Report
  await page.locator('#submit-report-nav').click();

  // Verify that the correct page is displayed
  await expect(page).toHaveURL(/\/submit\/?$/);

  // Close the browser context
  await page.context().close();
});

// Test that signed-in users can navigate to My Dashboard
test('can navigate to My Dashboard', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  // Navigate to My Dashboard
  await page.locator('#dashboard-nav').click();

  // Verify that the correct page is displayed
  await expect(page).toHaveURL(/\/dashboard\/?$/);

  // Close the browser context
  await page.context().close();
});
