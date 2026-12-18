'use client';

import { useState } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { submitFeedback } from '@/lib/feedbackActions';

/** Set to false to accept feedback again. */
const FEEDBACK_PAUSED = true;

export default function FeedbackForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!message.trim()) {
      setError('Please enter your feedback.');
      return;
    }

    setSubmitting(true);
    setSuccess(false);
    setError('');

    try {
      const result = await submitFeedback(name, email, message);

      if (result.success) {
        setSuccess(true);
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setError(result.error || 'Unable to submit feedback. Please try again.');
      }
    } catch {
      setError('Unable to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card
      className="border-0 shadow-sm mx-auto"
      style={{ maxWidth: '800px', borderRadius: '12px' }}
    >
      <Card.Body className="p-4 p-md-5">
        <h4 className="fw-bold mb-2" style={{ color: 'var(--mm-primary)' }}>
          Help us improve our website.
        </h4>

        <p className="text-muted mb-4">
          Your feedback will be subject to review by our team and may be posted publicly on our{' '}
          <a
            href="https://manoa-maintenance.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: 'var(--mm-primary)',
              textDecoration: 'underline',
              fontWeight: 600,
            }}
          >
            project page
          </a>
          . You may leave the Name and Email fields blank if you wish to remain anonymous.
        </p>

        {success && (
          <Alert variant="success">
            Thank you for your feedback! Your message has been submitted successfully.
          </Alert>
        )}

        {error && <Alert variant="danger">{error}</Alert>}

        <Alert variant="info">
          We are currently not accepting any more feedback. Thank you for your interest!
        </Alert>

        <fieldset disabled={FEEDBACK_PAUSED}>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-4" controlId="feedbackName">
            <Form.Label className="fw-semibold">
              Name <span className="text-muted fw-normal">(Optional)</span>
            </Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={submitting}
              maxLength={100}
              size="lg"
            />
          </Form.Group>

          <Form.Group className="mb-4" controlId="feedbackEmail">
            <Form.Label className="fw-semibold">
              Email Address <span className="text-muted fw-normal">(Optional)</span>
            </Form.Label>
            <Form.Control
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={submitting}
              size="lg"
            />
            <Form.Text className="text-muted">
               Providing your email allows us to follow up with you regarding your feedback.
            </Form.Text>
          </Form.Group>

          <Form.Group className="mb-4" controlId="feedbackMessage">
            <Form.Label className="fw-semibold">
              Your Feedback <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={6}
              placeholder="Tell us what you think about Manoa Maintenance"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
              maxLength={2000}
              disabled={submitting}
              style={{ resize: 'vertical' }}
            />
            <Form.Text className="text-muted">
              {message.length}/2000 characters
            </Form.Text>
          </Form.Group>

          <Button
            type="submit"
            disabled={submitting || !message.trim()}
            className="border-0 px-4 py-2 fw-semibold"
            style={{ backgroundColor: 'var(--mm-primary)' }}
          >
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </Button>
        </Form>
        </fieldset>
      </Card.Body>
    </Card>
  );
}
