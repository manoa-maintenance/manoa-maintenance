import { Container } from 'react-bootstrap';
import FeedbackForm from '@/components/FeedbackForm';

const FeedbackPage = () => (
  <main style={{ backgroundColor: 'var(--mm-background)', minHeight: '100vh' }}>
    <div
      style={{
        backgroundColor: 'var(--mm-primary)',
        color: '#fff',
        padding: '48px 0',
      }}
    >
      <Container>
        <div
          style={{
            fontSize: '12px',
            letterSpacing: '2px',
            fontWeight: 600,
            color: '#e8df99',
            marginBottom: '12px',
          }}
        >
          MANOA MAINTENANCE / FEEDBACK
        </div>

        <h1 className="fw-bold mb-2" style={{ fontSize: '42px' }}>
          Any Feedback?
        </h1>

        <p className="mb-0" style={{ color: '#d1dfd9' }}>
          We are actively looking for feedback from UH community members.
          Please share your experience and any suggestions for the team below.
        </p>
      </Container>
    </div>

    <Container className="py-5">
      <FeedbackForm />
    </Container>
  </main>
);

export default FeedbackPage;
