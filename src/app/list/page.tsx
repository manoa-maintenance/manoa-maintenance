import { Col, Container, Row, Table } from 'react-bootstrap';
import { ReportStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import ReportItem from '@/components/ReportItem';
import ReportFilters from '@/components/ReportFilters';
import { auth } from '@/lib/auth';

type BrowsePageProps = {
  searchParams: Promise<{ location?: string; status?: string }>;
};

/** Browse all maintenance reports submitted by students, with location and status filters. Public. */
const BrowsePage = async ({ searchParams }: BrowsePageProps) => {
  const { location = '', status = '' } = await searchParams;
  const trimmedLocation = location.trim();
  const isValidStatus = (Object.values(ReportStatus) as string[]).includes(status);

  const session = await auth();
  const email = session?.user?.email;
  const isAdmin = session?.user?.role === 'ADMIN';

  const reports = await prisma.maintenanceReport.findMany({
    where: {
      ...(trimmedLocation && { location: { contains: trimmedLocation, mode: 'insensitive' } }),
      ...(isValidStatus && { status: status as ReportStatus }),
    },
    orderBy: { createdAt: 'desc' },
  });

  // IDs of the reports the signed-in user has favorited, so each star starts in the right state.
  const favoritedIds = new Set(
    email
      ? (
          await prisma.favorite.findMany({
            where: { user: { email } },
            select: { reportId: true },
          })
        ).map((favorite) => favorite.reportId)
      : [],
  );

  return (
    <main>
      <Container id="list" fluid className="py-3">
        <Row>
          <Col>
            <h1>Browse Reports</h1>
            {/* Add Report links to the Submit page, which doesn't exist yet. Signed-out visitors sign in first. */}
            <ReportFilters
              location={trimmedLocation}
              status={isValidStatus ? status : ''}
              addReportHref={session ? '/submit' : `/auth/signin?callbackUrl=${encodeURIComponent('/submit')}`}
            />
            {reports.length === 0 ? (
              <p className="text-muted">No reports match these filters.</p>
            ) : (
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th className="text-center">Favorite</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <ReportItem
                      key={report.id}
                      {...report}
                      showFavorite
                      initiallyFavorited={favoritedIds.has(report.id)}
                      isAdmin={isAdmin}
                    />
                  ))}
                </tbody>
              </Table>
            )}
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default BrowsePage;
