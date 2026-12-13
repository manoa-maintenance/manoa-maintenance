import { test } from './auth-utils';
import { AdminPages } from './page-objects/AdminPages';

// Allow extra time for authentication and page navigation.
test.slow();

// Test that an administrator can access the Admin page.
test('admin can access the admin page', async ({ getUserPage }) => {
  // Sign in using the administrator account.
  const page = await getUserPage('admin@foo.com', 'changeme');

  try {
    const adminPages = new AdminPages(page);

    // Open the home page.
    await adminPages.goto();

    // Verify that the administrator is signed in.
    await adminPages.verifySignedIn('admin@foo.com');

    // Verify that the Admin navigation link is visible.
    await adminPages.verifyAdminLinkVisible();

    // Navigate to the Admin page and verify its heading.
    await adminPages.navigateToAdmin();
  } finally {
    // Close the browser context after testing.
    await page.context().close();
  }
});

// Test that administrators can view registered users.
test('admin can view registered users', async ({ getUserPage }) => {
  // Sign in using the administrator account.
  const page = await getUserPage('admin@foo.com', 'changeme');

  try {
    const adminPages = new AdminPages(page);

    // Open the Admin page.
    await adminPages.gotoAdmin();

    // Verify that the registered users table is displayed.
    await adminPages.verifyUsersTable();
  } finally {
    // Close the browser context after testing.
    await page.context().close();
  }
});

// Test that regular users cannot see the Admin navigation link.
test('regular users cannot see the admin navigation link', async ({ getUserPage }) => {
  // Sign in using a regular user account.
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    const adminPages = new AdminPages(page);

    // Open the home page.
    await adminPages.goto();

    // Verify that the Admin navigation link is hidden.
    await adminPages.verifyAdminLinkHidden();
  } finally {
    // Close the browser context after testing.
    await page.context().close();
  }
});
