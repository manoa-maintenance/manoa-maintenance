import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, Col, Container, Row } from 'react-bootstrap';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import FavoriteButton from '@/components/FavoriteButton';
import StatusSelect from '@/components/StatusSelect';
import { reportCategoryLabels, reportStatusLabels, reportStatusVariants } from '@/lib/reportLabels';

type ReportDetailsPageProps = {
  params: Promise<{ id: string }>;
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

  const [favorite, related] = await Promise.all([
    email ? prisma.favorite.findFirst({ where: { reportId, user: { email } }, select: { id: true } }) : null,
    prisma.maintenanceReport.findMany({
      where: { location: report.location, NOT: { id: reportId } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  return (
    <main>
      <Container fluid className="py-3">
        <Link href="/list" className="d-inline-block mb-3">
          &larr; Back to Browse Reports
        </Link>
        <Row className="g-4">
          <Col lg={8}>
            <div className="card">
              <div className="card-body">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                  <h1 className="h2 mb-0">{report.title}</h1>
                  <Badge bg={reportStatusVariants[report.status]} className="fs-6">
                    {reportStatusLabels[report.status]}
                  </Badge>
                </div>

                <dl className="row mb-4">
                  <dt className="col-sm-3">Location</dt>
                  <dd className="col-sm-9">{report.location}</dd>
                  <dt className="col-sm-3">Category</dt>
                  <dd className="col-sm-9">{reportCategoryLabels[report.category]}</dd>
                  <dt className="col-sm-3">Submitted</dt>
                  <dd className="col-sm-9">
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
                    className="img-fluid rounded mb-4"
                  />
                )}

                <h2 className="h5">Description</h2>
                <p style={{ whiteSpace: 'pre-line' }}>{report.description}</p>

                <div className="d-flex flex-wrap align-items-start gap-3 pt-3 border-top">
                  <FavoriteButton reportId={report.id} initiallyFavorited={favorite !== null} />
                  {isAdmin && <StatusSelect reportId={report.id} status={report.status} />}
                </div>
              </div>
            </div>
          </Col>

          <Col lg={4}>
            <div className="card">
              <h2 className="card-header h5 mb-0">Other reports at this location</h2>
              {related.length === 0 ? (
                <div className="card-body text-muted">No other reports at this location.</div>
              ) : (
                <div className="list-group list-group-flush">
                  {related.map((item) => (
                    <Link key={item.id} href={`/report/${item.id}`} className="list-group-item list-group-item-action">
                      <div className="fw-semibold">{item.title}</div>
                      <Badge bg={reportStatusVariants[item.status]}>{reportStatusLabels[item.status]}</Badge>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default ReportDetailsPage;
