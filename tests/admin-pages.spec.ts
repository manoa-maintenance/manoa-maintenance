import { test, expect } from './auth-utils';

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

test.slow();

// Test that an administrator can access the Admin page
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

  // Verify that the correct page is displayed
  await expect(page).toHaveURL(/\/admin\/?$/);

  // Verify that the User Management heading is displayed
  await expect(
    page.getByRole('heading', { name: 'User Management' }),
  ).toBeVisible();

  // Close the browser context
  await page.context().close();
});

// Test that administrators can view registered users
test('admin can view registered users', async ({ getUserPage }) => {
  // Sign in using the administrator account
  const page = await getUserPage('admin@foo.com', 'changeme');

  // Open the Admin page
  await page.goto(`${BASE_URL}/admin`);

  // Verify that the Users table is displayed
  await expect(
    page.getByRole('columnheader', { name: 'Email' }),
  ).toBeVisible();

  await expect(
    page.getByRole('columnheader', { name: 'Role' }),
  ).toBeVisible();

  // Verify that registered users are listed
  await expect(page.getByRole('cell', { name: 'admin@foo.com' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'john@foo.com' })).toBeVisible();

  // Verify that the old inventory table is removed
  await expect(
    page.getByRole('heading', { name: 'List Stuff Admin' }),
  ).toHaveCount(0);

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
