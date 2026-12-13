import { test, expect } from './auth-utils';
import { SignOutPage } from './page-objects/SignOutPage';

// Allow extra time for authentication and sign-out redirects.
test.slow();

// Test that the Sign Out confirmation page displays correctly.
test('displays the sign out confirmation page', async ({ getUserPage }) => {
  // Sign in using a regular user account.
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    const signOutPage = new SignOutPage(page);

    // Open the Sign Out confirmation page.
    await signOutPage.goto();

    // Verify that the heading and buttons are visible.
    await signOutPage.verifyPageVisible();
  } finally {
    // Close the browser context after testing.
    await page.context().close();
  }
});

// Test that Cancel returns home without signing out.
test('can cancel signing out', async ({ getUserPage }) => {
  // Sign in using a regular user account.
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    const signOutPage = new SignOutPage(page);

    // Open the Sign Out confirmation page.
    await signOutPage.goto();

    // Cancel signing out and return to the homepage.
    await signOutPage.cancelSignOut();

    // Verify that the user is still signed in.
    await expect(
      page.getByRole('button', { name: 'john@foo.com' }),
    ).toBeVisible();
  } finally {
    // Close the browser context after testing.
    await page.context().close();
  }
});

// Test that Sign Out ends the user's session.
test('can successfully sign out', async ({ getUserPage }) => {
  // Sign in using a regular user account.
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    const signOutPage = new SignOutPage(page);

    // Open the Sign Out confirmation page.
    await signOutPage.goto();

    // Confirm signing out and wait for the homepage.
    await signOutPage.confirmSignOut();

    // Verify that the signed-in account menu disappears.
    await signOutPage.verifySignedOut('john@foo.com');
  } finally {
    // Close the browser context after testing.
    await page.context().close();
  }
});
