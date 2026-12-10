import { Container, Table } from 'react-bootstrap';
import { prisma } from '@/lib/prisma';
import { adminProtectedPage } from '@/lib/page-protection';
import { auth } from '@/lib/auth';

const AdminPage = async () => {
  // Verify that the current user has administrator access
  const session = await auth();

  adminProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );

  // Retrieve registered users from the database
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      role: true,
    },
    orderBy: {
      email: 'asc',
    },
  });

  return (
    <main>
      <Container fluid className="py-4">
        <h1 className="mb-4">User Management</h1>

        {/* Display registered users and their roles */}
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.email}</td>
                <td>{user.role}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Container>
    </main>
  );
};

export default AdminPage;
