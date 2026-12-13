import { test, expect } from './auth-utils';
import { compare } from 'bcrypt';
import { prisma } from '../src/lib/prisma';
import { ChangePasswordPage } from './page-objects/ChangePasswordPage';
import { SignupPage } from './page-objects/SignupPage';

// Allow extra time for authentication and database operations.
test.slow();

// Test that the Change Password page displays correctly.
test('displays the change password form', async ({ getUserPage }) => {
  // Sign in using a regular user account.
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    const changePasswordPage = new ChangePasswordPage(page);

    // Open the Change Password page.
    await changePasswordPage.goto();

    // Verify that the form and buttons are visible.
    await changePasswordPage.verifyFormVisible();
  } finally {
    // Close the browser context after testing.
    await page.context().close();
  }
});

// Test that valid password inputs can be entered and reset.
test('accepts valid password inputs and resets the form', async ({ getUserPage }) => {
  // Sign in using a regular user account.
  const page = await getUserPage('john@foo.com', 'changeme');

  try {
    const changePasswordPage = new ChangePasswordPage(page);

    // Open the Change Password page.
    await changePasswordPage.goto();

    // Enter valid password values.
    await changePasswordPage.fillValidForm(
      'changeme',
      'NewPassword123',
    );

    // Verify that all fields contain the expected values.
    await changePasswordPage.verifyFormValues(
      'changeme',
      'NewPassword123',
    );

    // Reset the form and verify that all fields are empty.
    await changePasswordPage.resetForm();
  } finally {
    // Close the browser context after testing.
    await page.context().close();
  }
});

// Test that a signed-in user can successfully change their password.
test('can successfully change password', async ({ page }) => {
  // Generate a unique email for a temporary test account.
  const email = `password-${crypto.randomUUID()}@example.com`;
  const oldPassword = 'TestPassword123';
  const newPassword = 'UpdatedPassword123';

  const signupPage = new SignupPage(page);
  const changePasswordPage = new ChangePasswordPage(page);

  try {
    // Register a temporary account through the signup form.
    await signupPage.goto();
    await signupPage.register(email, oldPassword);

    // Verify that registration succeeded and the user is signed in.
    await signupPage.verifySuccessfulSignup(email);

    // Navigate to the Change Password page.
    await changePasswordPage.goto();
    await changePasswordPage.verifyFormVisible();

    // Enter the current password and the new password.
    await changePasswordPage.fillValidForm(
      oldPassword,
      newPassword,
    );

    // Submit the password change form.
    await page.getByRole('button', {
      name: 'Change Password',
    }).click();

    // Verify that the success message appears.
    await expect(
      page.getByText('Password Changed', { exact: true }),
    ).toBeVisible({ timeout: 15000 });

    // Retrieve the updated account from the database.
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Verify that the account still exists.
    expect(user).not.toBeNull();

    // Verify that the new password matches the stored hash.
    const passwordUpdated = await compare(
      newPassword,
      user!.password,
    );

    expect(passwordUpdated).toBe(true);

    // Verify that the previous password no longer works.
    const oldPasswordValid = await compare(
      oldPassword,
      user!.password,
    );

    expect(oldPasswordValid).toBe(false);
  } finally {
    // Delete the temporary account even if the test fails.
    await prisma.user.deleteMany({
      where: { email },
    });
  }
});
