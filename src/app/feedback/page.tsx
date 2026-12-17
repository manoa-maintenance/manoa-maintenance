import { Container } from 'react-bootstrap';

const FeedbackPage = () => (
  <main style={{ backgroundColor: '#f6f6f0', minHeight: '100vh' }}>
    <div
      style={{
        backgroundColor: '#06382e',
        color: '#fff',
        padding: '48px 0',
      }}
    >
      <Container>
        <h1 className="fw-bold mb-2" style={{ fontSize: '42px' }}>
          Feedback
        </h1>
      </Container>
    </div>

    <Container className="py-5 text-center">
      <p className="fs-4" style={{ color: '#06382e' }}>
        We are currently not accepting any more feedback. Thank you for your interest!
      </p>
    </Container>
  </main>
);

export default FeedbackPage;
