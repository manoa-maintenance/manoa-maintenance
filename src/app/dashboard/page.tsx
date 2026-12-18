import Link from 'next/link';
import { Badge, Col, Container, Row, Table } from 'react-bootstrap';
import { ClipboardCheck, PlusCircle, Star, ArrowRight } from 'react-bootstrap-icons';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { loggedInProtectedPage } from '@/lib/page-protection';
import ReportItem from '@/components/ReportItem';

const DashboardPage = async () => {
  const session = await auth();

  loggedInProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );

  const email = session?.user?.email || '';
  const isAdmin = session?.user?.role === 'ADMIN';

  // Run both lookups at the same time; they don't depend on each other.
  const [submittedReports, favorites] = await Promise.all([
    prisma.maintenanceReport.findMany({
      where: { owner: email },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.favorite.findMany({
      where: { user: { email } },
      include: { report: true },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  // Only retrieve spam-reported posts for administrators.
const spamReportedPosts = isAdmin
  ? await prisma.maintenanceReport.findMany({
    where: {
      spamReports: {
        some: {},
      },
    },
    orderBy: [
      {
        spamReports: {
          _count: 'desc',
        },
      },
      {
        createdAt: 'desc',
      },
    ],
    include: {
      _count: {
        select: { spamReports: true },
      },
    },
  })
  : [];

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
            MANOA MAINTENANCE / MY ACCOUNT
          </div>

          <h1 className="fw-bold mb-2" style={{ fontSize: '42px' }}>
            My Dashboard
          </h1>

          <p className="mb-0" style={{ color: '#d1dfd9' }}>
            Your relevant reports in one place.
          </p>
        </Container>
      </div>

      <Container className="py-5">
        <Row className="g-4 mb-5">
          <Col md={6}>
            <div
              className="mm-card rounded-3 p-4 h-100"
              style={{
                backgroundColor: 'var(--mm-card)',
                border: '1px solid var(--mm-border)',
              }}
            >
              <ClipboardCheck size={27} color="#146a4a" />

              <h2
                className="fw-bold mt-3 mb-1"
                style={{ fontSize: '42px', color: '#083a2d' }}
              >
                {submittedReports.length}
              </h2>

              <p className="mb-0" style={{ color: '#4b625a' }}>
                Reports submitted
              </p>
            </div>
          </Col>

          <Col md={6}>
            <div
              className="mm-card rounded-3 p-4 h-100"
              style={{ backgroundColor: '#eae4b1' }}
            >
              <Star size={27} color="#725d16" />

              <h2
                className="fw-bold mt-3 mb-1"
                style={{ fontSize: '42px', color: '#083a2d' }}
              >
                {favorites.length}
              </h2>

              <p className="mb-0" style={{ color: '#4b625a' }}>
                Saved reports
              </p>
            </div>
          </Col>
        </Row>

        <section
          className="mm-card rounded-3 p-4 mb-4"
          style={{
            backgroundColor: 'var(--mm-card)',
            border: '1px solid var(--mm-border)',
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 className="h4 fw-bold mb-1" style={{ color: 'var(--mm-primary)' }}>
                My Submitted Reports
              </h2>
              <p className="text-muted small mb-0">
                Keep track of the maintenance issues you&apos;ve reported.
              </p>
            </div>

            <Badge bg="success">{submittedReports.length}</Badge>
          </div>

          <hr />

          {submittedReports.length === 0 ? (
            <div className="d-flex align-items-start gap-3 py-3">
              <div
                className="mm-card rounded-3 p-3"
                style={{ backgroundColor: '#e9f0eb' }}
              >
                <PlusCircle size={28} color="#146a4a" />
              </div>

              <div>
                <h3 className="h6 fw-bold mb-2">
                  Nothing reported yet
                </h3>
                <p className="text-muted small mb-3">
                  Spot something broken on campus? Submit your first report.
                </p>
                <Link
                  href="/submit"
                  className="btn btn-success btn-sm"
                >
                  Submit a Report <ArrowRight className="ms-1" />
                </Link>
              </div>
            </div>
          ) : (
            <Table hover responsive className="align-middle">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {submittedReports.map((report) => (
                  <ReportItem key={report.id} {...report} />
                ))}
              </tbody>
            </Table>
          )}
        </section>

        {/* Admin: Posts Reported as Spam */}
        {isAdmin && (
          <section
            className="mm-card rounded-3 p-4 mb-4"
            style={{
              backgroundColor: 'var(--mm-card)',
              border: '1px solid var(--mm-border)',
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h2 className="h4 fw-bold mb-1" style={{ color: 'var(--mm-primary)' }}>
                  Posts Reported as Spam
                </h2>
                <p className="text-muted small mb-0">
                  Review maintenance reports flagged as spam by users.
                </p>
              </div>
 
              <Badge bg="danger">{spamReportedPosts.length}</Badge>
            </div>
 
            <hr />
 
            {spamReportedPosts.length === 0 ? (
              <div className="py-3">
                <h3 className="h6 fw-bold mb-2">
                  No spam reports yet
                </h3>
                <p className="text-muted small mb-0">
                  Posts reported as spam by users will appear here.
                </p>
              </div>
            ) : (
              <Table hover responsive className="align-middle">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Spam Reports</th>
                  </tr>
                </thead>
                <tbody>
                  {spamReportedPosts.map(({ _count, ...report }) => (
                    <ReportItem
                      key={report.id}
                      {...report}
                      spamCount={_count.spamReports}
                    />
                  ))}
                </tbody>
              </Table>
            )}
          </section>
        )}
        <section
          className="mm-card rounded-3 p-4"
          style={{
            backgroundColor: 'var(--mm-card)',
            border: '1px solid var(--mm-border)',
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 className="h4 fw-bold mb-1" style={{ color: 'var(--mm-primary)' }}>
                My Favorited Reports
              </h2>
              <p className="text-muted small mb-0">
                Maintenance reports you&apos;ve saved for later.
              </p>
            </div>

            <Badge bg="success">{favorites.length}</Badge>
          </div>

          <hr />

          {favorites.length === 0 ? (
            <div className="d-flex align-items-start gap-3 py-3">
              <div
                className="mm-card rounded-3 p-3"
                style={{ backgroundColor: '#f3efd4' }}
              >
                <Star size={28} color="#937c24" />
              </div>

              <div>
                <h3 className="h6 fw-bold mb-2">
                  No saved reports
                </h3>
                <p className="text-muted small mb-3">
                  Favorite maintenance reports to keep track of them here.
                </p>
                <Link href="/list" className="btn btn-success btn-sm">
                  Browse Reports <ArrowRight className="ms-1" />
                </Link>
              </div>
            </div>
          ) : (
            <Table hover responsive className="align-middle">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {favorites.map((favorite) => (
                  <ReportItem key={favorite.id} {...favorite.report} />
                ))}
              </tbody>
            </Table>
          )}
        </section>
      </Container>
    </main>
  );
};

export default DashboardPage;
