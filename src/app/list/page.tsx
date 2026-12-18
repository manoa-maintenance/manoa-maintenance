import { Badge, Container, Table } from 'react-bootstrap';
import { ReportCategory, ReportStatus } from '@prisma/client';
import { Search } from 'react-bootstrap-icons';
import { prisma } from '@/lib/prisma';
import ReportItem from '@/components/ReportItem';
import ReportFilters from '@/components/ReportFilters';
import CampusOverview from '@/components/CampusOverview';
import { auth } from '@/lib/auth';

type BrowsePageProps = {
  searchParams: Promise<{ location?: string; status?: string; category?: string; sort?: string }>;
};

/** Browse all maintenance reports submitted by students, with location, category and status filters and a date sort. Public. */
const BrowsePage = async ({ searchParams }: BrowsePageProps) => {
  const { location = '', status = '', category = '', sort = '' } = await searchParams;
  const trimmedLocation = location.trim();
  const isValidStatus = (Object.values(ReportStatus) as string[]).includes(status);
  const isValidCategory = (Object.values(ReportCategory) as string[]).includes(category);
  const sortOrder = sort === 'oldest' ? 'asc' : 'desc';
  const sortValue = sort === 'oldest' ? 'oldest' : 'newest';

  const session = await auth();
  const email = session?.user?.email;
  const isAdmin = session?.user?.role === 'ADMIN';

  // One query: the reports, plus the signed-in user's favorite for each one (empty when signed out),
  // so each star starts in the right state without a second round trip.
  const rows = await prisma.maintenanceReport.findMany({
    where: {
      ...(trimmedLocation && { location: { contains: trimmedLocation, mode: 'insensitive' } }),
      ...(isValidStatus && { status: status as ReportStatus }),
      ...(isValidCategory && { category: category as ReportCategory }),
    },
    orderBy: { createdAt: sortOrder },
    include: {
      favorites: {
        where: { user: { email: email ?? '' } },
        select: { reportId: true },
      },
      upvotes: {
        where: { user: { email: email ?? '' } },
        select: { reportId: true },
      },
      _count: { select: { upvotes: true } },
    },
  });
  const favoritedIds = new Set(rows.filter((row) => row.favorites.length > 0).map((row) => row.id));

  // Campus-wide counts, ignoring the filters, so the overview always shows the whole campus.
  const statusCounts = await prisma.maintenanceReport.groupBy({
    by: ['status'],
    _count: { _all: true },
  });
  const countFor = (status: ReportStatus) =>
    statusCounts.find((row) => row.status === status)?._count._all ?? 0;
  const campusCounts = {
    pending: countFor(ReportStatus.PENDING),
    inProgress: countFor(ReportStatus.IN_PROGRESS),
    resolved: countFor(ReportStatus.RESOLVED),
    total: statusCounts.reduce((sum, row) => sum + row._count._all, 0),
  };

  return (
    <main style={{ backgroundColor: 'var(--mm-background)', minHeight: '100vh' }}>
      <div
        style={{
          backgroundColor: 'var(--mm-primary)',
          color: '#fff',
          padding: '48px 0',
        }}
      >
        <Container id="list">
          <div
            style={{
              fontSize: '12px',
              letterSpacing: '2px',
              fontWeight: 600,
              color: '#e8df99',
              marginBottom: '12px',
            }}
          >
            MANOA MAINTENANCE / BROWSE
          </div>

          <h1 className="fw-bold mb-2" style={{ fontSize: '42px' }}>
            Browse Reports
          </h1>

          <p className="mb-0" style={{ color: '#d1dfd9' }}>
            Every maintenance issue students have reported across campus.
          </p>
        </Container>
      </div>

      <Container className="py-5">
        <CampusOverview {...campusCounts} />

        <section
          className="mm-card mm-section rounded-3 p-4 mb-4"
          style={{
            backgroundColor: 'var(--mm-card)',
            border: '1px solid var(--mm-border)',
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 className="h4 fw-bold mb-1" style={{ color: 'var(--mm-primary)' }}>
                Find Reports
              </h2>
              <p className="text-muted small mb-0">
                Filter by location, category or status, and choose how results are sorted.
              </p>
            </div>
          </div>

          <hr />

          {/* Add Report links to the Submit page. Signed-out visitors sign in first. */}
          <ReportFilters
            location={trimmedLocation}
            status={isValidStatus ? status : ''}
            category={isValidCategory ? category : ''}
            sort={sortValue}
            addReportHref={session ? '/submit' : `/auth/signin?callbackUrl=${encodeURIComponent('/submit')}`}
          />
        </section>

        <section
          className="mm-card mm-section rounded-3 p-4"
          style={{
            backgroundColor: 'var(--mm-card)',
            border: '1px solid var(--mm-border)',
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 className="h4 fw-bold mb-1" style={{ color: 'var(--mm-primary)' }}>
                All Reports
              </h2>
              <p className="text-muted small mb-0">
                Reports that match your current filters, sorted by date.
              </p>
            </div>

            <Badge bg="success">{rows.length}</Badge>
          </div>

          <hr />

          {rows.length === 0 ? (
            <div className="d-flex align-items-start gap-3 py-3">
              <div
                className="mm-card rounded-3 p-3"
                style={{ backgroundColor: '#e9f0eb' }}
              >
                <Search size={28} color="#146a4a" />
              </div>

              <div>
                <h3 className="h6 fw-bold mb-2">No reports match these filters</h3>
                <p className="text-muted small mb-0">
                  Try a different location, category or status, or clear the filters to see everything.
                </p>
              </div>
            </div>
          ) : (
            <Table hover responsive className="align-middle mm-table-hover">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th className="text-center">Upvotes</th>
                  <th className="text-center">Favorite</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((report) => (
                  <ReportItem
                    key={report.id}
                    {...report}
                    showFavorite
                    showUpvote
                    upvoteCount={report._count.upvotes}
                    initiallyUpvoted={report.upvotes.length > 0}
                    initiallyFavorited={favoritedIds.has(report.id)}
                    isAdmin={isAdmin}
                  />
                ))}
              </tbody>
            </Table>
          )}
        </section>
      </Container>
    </main>
  );
};

export default BrowsePage;
