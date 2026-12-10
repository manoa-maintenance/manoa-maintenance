import { test, expect } from './auth-utils';

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

test.slow();

// Test that an administrator can sign in and access the Admin page
test('admin can access the admin page', async ({ getUserPage }) => {
  // Sign in using the administrator account
  const page = await getUserPage('admin@foo.com', 'changeme');

  // Open the home page
  await page.goto(BASE_URL);

  // Verify that the administrator is signed in
  await expect(
    page.getByRole('button', { name: 'admin@foo.com' }),
  ).toBeVisible();

  // Verify that the Admin navigation link is available
  await expect(page.locator('#admin-stuff-nav')).toBeVisible();

  // Navigate to the Admin page
  await page.locator('#admin-stuff-nav').click();

  // Verify that the administrator reaches the correct page
  await expect(page).toHaveURL(/\/admin\/?$/);

  // Verify that the Admin page displays its existing sections
  await expect(
    page.getByRole('heading', { name: 'List Stuff Admin' }),
  ).toBeVisible();

  await expect(
    page.getByRole('heading', { name: 'List Users Admin' }),
  ).toBeVisible();

  // Close the browser context
  await page.context().close();
});

// Test that the Admin page displays its existing tables
test('admin can view the admin tables', async ({ getUserPage }) => {
  // Sign in using the administrator account
  const page = await getUserPage('admin@foo.com', 'changeme');

  // Open the Admin page
  await page.goto(`${BASE_URL}/admin`);

  // Verify that the Stuff table is displayed
  await expect(
    page.getByRole('columnheader', { name: 'Quantity' }),
  ).toBeVisible();

  await expect(
    page.getByRole('columnheader', { name: 'Condition' }),
  ).toBeVisible();

  // Verify that the Users table is displayed
  await expect(
    page.getByRole('columnheader', { name: 'Email' }),
  ).toBeVisible();

  await expect(
    page.getByRole('columnheader', { name: 'Role' }),
  ).toBeVisible();

  // Close the browser context
  await page.context().close();
});

// Test that regular users cannot see the Admin navigation link
test('regular users cannot see the admin navigation link', async ({ getUserPage }) => {
  // Sign in using a regular user account
  const page = await getUserPage('john@foo.com', 'changeme');

  // Open the home page
  await page.goto(BASE_URL);

  // Verify that the Admin navigation link is not displayed
  await expect(page.locator('#admin-stuff-nav')).toHaveCount(0);

  // Close the browser context
  await page.context().close();
});
