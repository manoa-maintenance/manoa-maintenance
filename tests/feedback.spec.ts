import { test } from '@playwright/test';
import { FeedbackPage } from './page-objects/FeedbackPage';

// Tests for the feedback page.
test.describe('Feedback Page', () => {
  // Open the feedback page before each test.
  test.beforeEach(async ({ page }) => {
    const feedbackPage = new FeedbackPage(page);

    // Navigate to the feedback page and wait for the form.
    await feedbackPage.goto();
  });

  // Check that the feedback form and its fields are displayed.
  test('displays the feedback form', async ({ page }) => {
    const feedbackPage = new FeedbackPage(page);

    // Verify all required form elements are visible.
    await feedbackPage.verifyFormVisible();
  });

  // Check that users must enter feedback before submitting.
  test('requires a feedback message', async ({ page }) => {
    const feedbackPage = new FeedbackPage(page);

    // The submit button should initially be disabled.
    await feedbackPage.verifySubmitDisabled();

    // Enter feedback and wait for React to update the counter.
    await feedbackPage.enterFeedback('This is test feedback.');

    // The submit button should now be enabled.
    await feedbackPage.verifySubmitEnabled();

    // Clear the feedback message.
    await feedbackPage.clearFeedback();

    // The submit button should become disabled again.
    await feedbackPage.verifySubmitDisabled();
  });

  // Check that name and email are optional.
  test('allows name and email to remain empty', async ({ page }) => {
    const feedbackPage = new FeedbackPage(page);

    // Verify that name and email are not required.
    await feedbackPage.verifyOptionalFields();

    // Enter feedback without providing contact information.
    await feedbackPage.enterFeedback('Anonymous feedback test');

    // The form should allow submission.
    await feedbackPage.verifySubmitEnabled();
  });

  // Check the project homepage hyperlink.
  test('links to the project homepage', async ({ page }) => {
    const feedbackPage = new FeedbackPage(page);

    // Verify the link destination and new-tab behavior.
    await feedbackPage.verifyProjectLink();
  });
});
