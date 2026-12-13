import { test, expect } from '@playwright/test';
import { prisma } from '../src/lib/prisma';
import { SignupPage } from './page-objects/SignupPage';

// Allow extra time for registration and database operations.
test.slow();

// Test that a new user can register and reach the dashboard.
test('can register a new user and redirect to dashboard', async ({ page }) => {
  // Create the Signup Page Object.
  const signupPage = new SignupPage(page);

  // Generate a unique email to avoid conflicts between test runs.
  const email = `signup-${crypto.randomUUID()}@example.com`;
  const password = 'TestPassword123';

  try {
    // Open the signup page.
    await signupPage.goto();

    // Register a new account using the Page Object.
    await signupPage.register(email, password);

    // Verify the redirect and that the user is signed in.
    await signupPage.verifySuccessfulSignup(email);

    // Verify that the account was saved in the database.
    const user = await prisma.user.findUnique({
      where: { email },
    });

    expect(user).not.toBeNull();
  } finally {
    // Remove the test account, even if an assertion fails.
    await prisma.user.deleteMany({
      where: { email },
    });
  }
});

// Test that duplicate email registration is rejected.
test('shows an error when registering an existing email', async ({ page }) => {
  // Create the Signup Page Object.
  const signupPage = new SignupPage(page);

  // Open the signup page.
  await signupPage.goto();

  // Attempt to register using an existing account's email.
  await signupPage.register('john@foo.com', 'TestPassword123');

  // Verify that an error appears and signup does not succeed.
  await signupPage.verifyDuplicateEmailError();

  // Verify that the existing account was not duplicated.
  const users = await prisma.user.count({
    where: { email: 'john@foo.com' },
  });

  expect(users).toBe(1);
});
