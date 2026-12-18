import { Container } from 'react-bootstrap';
import { loggedInProtectedPage } from '@/lib/page-protection';
import SubmitReportForm from '@/components/SubmitReportForm';
import { auth } from '@/lib/auth';

/** Add Report page. Only signed-in users can submit a report. */
const SubmitPage = async () => {
  const session = await auth();
  loggedInProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );
  return (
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
            MANOA MAINTENANCE / NEW REPORT
          </div>

          <h1 className="fw-bold mb-2" style={{ fontSize: '42px' }}>
            Submit a Maintenance Report
          </h1>

          <p className="mb-0" style={{ color: '#d1dfd9' }}>
            Spotted something broken on campus? Tell us what is wrong and where.
          </p>
        </Container>
      </div>

      <Container className="py-5">
        <SubmitReportForm />
      </Container>
    </main>
  );
};

export default SubmitPage;
