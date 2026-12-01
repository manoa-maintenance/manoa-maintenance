import { Col, Container, Row, Table } from 'react-bootstrap';
import { prisma } from '@/lib/prisma';
import ReportItem from '@/components/ReportItem';
import { loggedInProtectedPage } from '@/lib/page-protection';
import { auth } from '@/lib/auth';

/** Lists the reports the signed-in user has favorited. */
const FavoritesPage = async () => {
  // Protect the page, only logged in users can access it.
  const session = await auth();
  loggedInProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );
  const email = session?.user?.email || '';

  const favorites = await prisma.favorite.findMany({
    where: { user: { email } },
    include: { report: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <main>
      <Container id="favorites" fluid className="py-3">
        <Row>
          <Col>
            <h1>My Favorites</h1>
            {favorites.length === 0 ? (
              <p className="text-muted">
                You haven&apos;t favorited any reports yet. Open a report and click the star to save it here.
              </p>
            ) : (
              <Table striped bordered hover responsive>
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
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default FavoritesPage;
