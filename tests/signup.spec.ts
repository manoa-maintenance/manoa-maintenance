import { test, expect } from '@playwright/test';
import { prisma } from '../src/lib/prisma';

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';

test.slow();

// Test that a new user can register and reach the dashboard
test('can register a new user and redirect to dashboard', async ({ page }) => {
  // Generate a unique email for each test run
  const email = `signup-${crypto.randomUUID()}@example.com`;
  const password = 'TestPassword123';

  try {
    // Open the signup page
    await page.goto(`${BASE_URL}/auth/signup`);

    // Fill out the registration form
    await page.locator('#signupEmail').fill(email);
    await page.locator('#signupPassword').fill(password);
    await page.locator('#signupConfirmPassword').fill(password);

    // Submit the registration form
    await page.getByRole('button', { name: 'Create Account' }).click();

    // Verify that signup redirects to the dashboard
    await expect(page).toHaveURL(/\/dashboard\/?$/);

    // Verify that the new user is signed in
    await expect(
      page.getByRole('button', { name: email }),
    ).toBeVisible();

    // Verify that the account exists in the database
    const user = await prisma.user.findUnique({
      where: { email },
    });

    expect(user).not.toBeNull();
  } finally {
    // Remove the test account even if an assertion fails
    await prisma.user.deleteMany({
      where: { email },
    });
  }
});

// Test that duplicate email registration is rejected
test('shows an error when registering an existing email', async ({ page }) => {
  // Open the signup page
  await page.goto(`${BASE_URL}/auth/signup`);

  // Enter an existing account
  await page.locator('#signupEmail').fill('john@foo.com');
  await page.locator('#signupPassword').fill('TestPassword123');
  await page.locator('#signupConfirmPassword').fill('TestPassword123');

  // Submit the registration form
  await page.getByRole('button', { name: 'Create Account' }).click();

  // Verify that the duplicate email error appears
  await expect(
    page.getByText('Unable to create your account. Please try again.'),
  ).toBeVisible();

  // Verify that the user remains on the signup page
  await expect(page).toHaveURL(/\/auth\/signup\/?$/);

  // Verify that no duplicate account was created
  const users = await prisma.user.count({
    where: { email: 'john@foo.com' },
  });

  expect(users).toBe(1);
});
