import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, Col, Container, Row } from 'react-bootstrap';
import { ArrowLeft, ArrowRight, GeoAlt } from 'react-bootstrap-icons';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import FavoriteButton from '@/components/FavoriteButton';
import UpvoteButton from '@/components/UpvoteButton';
import StatusSelect from '@/components/StatusSelect';
import CommentsPanel, { CommentView } from '@/components/CommentsPanel';
import { reportStatusLabels, reportStatusVariants } from '@/lib/reportLabels';
import CategoryIcon from '@/components/CategoryIcon';
import DeleteReportButton from '@/components/DeleteReportButton';
import ReportSpamButton from '@/components/ReportSpamButton';

type ReportDetailsPageProps = {
  params: Promise<{ id: string }>;
};

const panelStyle = {
  backgroundColor: 'var(--mm-card)',
  border: '1px solid var(--mm-border)',
};

/** Shows one maintenance report with favorite and admin actions, plus other reports at the same location. Public. */
const ReportDetailsPage = async ({ params }: ReportDetailsPageProps) => {
  const { id } = await params;
  const reportId = Number(id);
  if (!Number.isInteger(reportId) || reportId < 1) {
    notFound();
  }

  const session = await auth();
  const email = session?.user?.email;
  const isAdmin = session?.user?.role === 'ADMIN';

  const report = await prisma.maintenanceReport.findUnique({ where: { id: reportId } });
  if (!report) {
    notFound();
  }

  const [upvoteCount, myUpvote] = await Promise.all([
    prisma.upvote.count({ where: { reportId } }),
    email ? prisma.upvote.findFirst({ where: { reportId, user: { email } }, select: { id: true } }) : null,
  ]);

  const [favorite, related, rawComments, spamReport] = await Promise.all([
    email ? prisma.favorite.findFirst({ where: { reportId, user: { email } }, select: { id: true } }) : null,
    prisma.maintenanceReport.findMany({
      where: {
        ...(report.latitude !== null && report.longitude !== null
          ? {
              latitude: report.latitude,
              longitude: report.longitude,
            }
          : {
              location: report.location,
            }),
        NOT: { id: reportId },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.comment.findMany({
      where: { reportId },
      orderBy: { createdAt: 'asc' },
      select: { id: true, body: true, createdAt: true, user: { select: { email: true } } },
    }),
     email
    ? prisma.spamReport.findFirst({
        where: { reportId, user: { email } },
        select: { id: true },
      })
    : null,
  ]);


  // Only send the viewer booleans to the browser, never the authors' emails.
  const comments: CommentView[] = rawComments.map((comment) => {
    const isOwn = !!email && comment.user.email === email;
    return {
      id: comment.id,
      body: comment.body,
      createdLabel: comment.createdAt.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      isOwn,
      canDelete: isOwn || isAdmin,
    };
  });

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
            MANOA MAINTENANCE / REPORT #{report.id}
          </div>

          <h1 className="fw-bold mb-2" style={{ fontSize: '42px' }}>
            {report.title}
          </h1>

          <p className="mb-0" style={{ color: '#d1dfd9' }}>
            {report.location}
          </p>
        </Container>
      </div>

      <Container className="py-5">
        <Link href="/list" className="d-inline-flex align-items-center gap-1 mb-4" style={{ color: '#146a4a', fontWeight: 600 }}>
          <ArrowLeft aria-hidden="true" /> Back to Browse Reports
        </Link>

        <Row className="g-4">
          <Col lg={8}>
            <section className="mm-card rounded-3 p-4" style={panelStyle}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h2 className="h4 fw-bold mb-1" style={{ color: 'var(--mm-primary)' }}>
                    Report Details
                  </h2>
                  <p className="text-muted small mb-0">What was reported and where it stands.</p>
                </div>

                <Badge bg={reportStatusVariants[report.status]} className="fs-6">
                  {reportStatusLabels[report.status]}
                </Badge>
              </div>

              <hr />

              <dl className="row mb-4">
                <dt className="col-sm-3 text-muted fw-normal">Location</dt>
                <dd className="col-sm-9 fw-semibold">{report.location}</dd>
                <dt className="col-sm-3 text-muted fw-normal">Category</dt>
                <dd className="col-sm-9 fw-semibold"><CategoryIcon category={report.category} /></dd>
                <dt className="col-sm-3 text-muted fw-normal">Submitted</dt>
                <dd className="col-sm-9 fw-semibold">
                  {report.createdAt.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </dd>
              </dl>

              {report.photoUrl && (
                <Image
                  src={report.photoUrl}
                  alt={`Photo of ${report.title}`}
                  width={800}
                  height={600}
                  unoptimized
                  className="img-fluid rounded-3 mb-4"
                />
              )}

              <h3 className="h6 fw-bold mb-2" style={{ color: 'var(--mm-primary)' }}>
                Description
              </h3>
              <p style={{ whiteSpace: 'pre-line' }}>{report.description}</p>

              <div className="d-flex flex-wrap align-items-start gap-3 pt-3 border-top">
                <UpvoteButton
                  reportId={report.id}
                  initialCount={upvoteCount}
                  initiallyUpvoted={myUpvote !== null}
                />
                <FavoriteButton
                reportId={report.id}
                initiallyFavorited={favorite !== null}
                />

                {session?.user?.role !== 'ADMIN' && (
                <ReportSpamButton
                  reportId={report.id}
                  initiallyReported={spamReport !== null}
                />
                )}
                
                {isAdmin && (
                  <>
                    <DeleteReportButton reportId={report.id} />
                    <StatusSelect reportId={report.id} status={report.status} />
                  </>
                )}
                </div>
            </section>
          </Col>

          <Col lg={4}>
            <section className="mm-card rounded-3 p-4" style={panelStyle}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h2 className="h4 fw-bold mb-1" style={{ color: 'var(--mm-primary)' }}>
                    Nearby Reports
                  </h2>
                  <p className="text-muted small mb-0">Other reports at this location.</p>
                </div>

                <Badge bg="success">{related.length}</Badge>
              </div>

              <hr />

              {related.length === 0 ? (
                <div className="d-flex align-items-start gap-3 py-3">
                  <div className="mm-card rounded-3 p-3" style={{ backgroundColor: '#e9f0eb' }}>
                    <GeoAlt size={28} color="#146a4a" />
                  </div>

                  <div>
                    <h3 className="h6 fw-bold mb-2">No other reports here</h3>
                    <p className="text-muted small mb-3">
                      Nothing else has been reported at this location yet.
                    </p>
                    <Link href="/list" className="btn btn-success btn-sm">
                      Browse Reports <ArrowRight className="ms-1" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {related.map((item) => (
                    <Link
                      key={item.id}
                      href={`/report/${item.id}`}
                      className="d-flex justify-content-between align-items-center gap-2 rounded-3 p-3 text-decoration-none"
                      style={{ backgroundColor: 'var(--mm-background)', color: 'var(--mm-primary)' }}
                    >
                      <span className="fw-semibold">{item.title}</span>
                      <Badge bg={reportStatusVariants[item.status]}>{reportStatusLabels[item.status]}</Badge>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </Col>
        </Row>

        <CommentsPanel
          reportId={report.id}
          signedIn={!!session}
          comments={comments}
          callbackUrl={`/report/${report.id}`}
        />
      </Container>
    </main>
  );
};

export default ReportDetailsPage;
