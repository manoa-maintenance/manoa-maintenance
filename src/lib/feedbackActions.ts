'use server';

import { Resend } from 'resend';

/** Set to false to accept feedback again. Keep in sync with FeedbackForm. */
const FEEDBACK_PAUSED = true;

export async function submitFeedback(name: string, email: string, message: string) {
  if (FEEDBACK_PAUSED) {
    return { success: false, error: 'We are currently not accepting any more feedback right now.' };
  }

  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedMessage = message.trim();

  if (trimmedName.length > 100) {
    return { success: false, error: 'Name must be 100 characters or fewer.' };
  }

  if (!trimmedMessage || trimmedMessage.length > 2000) {
    return { success: false, error: 'Feedback must be between 1 and 2000 characters.' };
  }

  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const feedbackEmail = process.env.FEEDBACK_EMAIL;
  const senderEmail = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !feedbackEmail || !senderEmail) {
    console.error('Feedback email environment variables are missing');
    return { success: false, error: 'Email service is not configured.' };
  }

  try {
    const resend = new Resend(apiKey);

    const { error } = await resend.emails.send({
      from: senderEmail,
      to: feedbackEmail,
      subject: 'New Manoa Maintenance Feedback',
      text: [
        'New feedback received from Manoa Maintenance',
        '',
        `Name: ${trimmedName || 'Anonymous'}`,
        `Email: ${trimmedEmail || 'Not provided'}`,
        '',
        'Feedback:',
        trimmedMessage,
      ].join('\n'),
      ...(trimmedEmail ? { replyTo: trimmedEmail } : {}),
    });

    if (error) {
      console.error('Resend email error:', error);
      return { success: false, error: 'Unable to send feedback. Please try again.' };
    }

    return { success: true };
  } catch (error) {
    console.error('Feedback submission error:', error);
    return { success: false, error: 'Unable to send feedback. Please try again.' };
  }
  
}
