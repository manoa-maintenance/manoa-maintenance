import { test } from './auth-utils';
import { UserPages } from './page-objects/UserPages';

// Allow extra time for authentication and page navigation.
test.slow();

// Test that a regular user can sign in.
test('can authenticate a regular user', async ({ getUserPage }) => {
  // Sign in using a regular user account.
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    const userPages = new UserPages(page);

    // Open the home page.
    await userPages.goto();

    // Verify that the user is signed in.
    await userPages.verifySignedIn('john@foo.com');

    // Verify that the main navigation links are displayed.
    await userPages.verifyNavigationLinks();
  } finally {
    // Close the browser context after testing.
    await page.context().close();
  }
});

// Test that users can navigate to Browse Reports.
test('can navigate to Browse Reports', async ({ page }) => {
  const userPages = new UserPages(page);

  // Open the home page.
  await userPages.goto();

  // Navigate to Browse Reports and verify the URL.
  await userPages.navigateToBrowseReports();
});

// Test that users can navigate to Campus Map.
test('can navigate to Campus Map', async ({ page }) => {
  const userPages = new UserPages(page);

  // Open the home page.
  await userPages.goto();

  // Navigate to Campus Map and verify the URL.
  await userPages.navigateToCampusMap();
});

// Test that signed-in users can navigate to Submit Report.
test('can navigate to Submit Report', async ({ getUserPage }) => {
  // Sign in using a regular user account.
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    const userPages = new UserPages(page);

    // Navigate to Submit Report and verify the URL.
    await userPages.navigateToSubmitReport();
  } finally {
    // Close the browser context after testing.
    await page.context().close();
  }
});

// Test that signed-in users can navigate to My Dashboard.
test('can navigate to My Dashboard', async ({ getUserPage }) => {
  // Sign in using a regular user account.
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    const userPages = new UserPages(page);

    // Navigate to My Dashboard and verify the URL.
    await userPages.navigateToDashboard();
  } finally {
    // Close the browser context after testing.
    await page.context().close();
  }
});
