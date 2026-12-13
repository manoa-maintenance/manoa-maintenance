import { test } from '@playwright/test';
import { NotAuthorizedPage } from './page-objects/NotAuthorizedPage';

// Test that the Not Authorized page loads correctly.
test('displays the Not Authorized page', async ({ page }) => {
  // Create the Page Object.
  const notAuthorizedPage = new NotAuthorizedPage(page);

  // Open the Not Authorized page.
  await notAuthorizedPage.goto();

  // Verify that the page and authorization message are visible.
  await notAuthorizedPage.verifyPageVisible();
});
