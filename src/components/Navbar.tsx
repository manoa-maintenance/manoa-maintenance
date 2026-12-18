'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { Container, Nav, Navbar, NavDropdown } from 'react-bootstrap';
import { BoxArrowRight, Lock, Tools } from 'react-bootstrap-icons';
import ThemeToggle from '@/components/ThemeToggle';

const NavBar: React.FC = () => {
  const { data: session, status } = useSession();
  const pathName = usePathname();
  const currentUser = session?.user?.email;
  const displayName = session?.user?.name ?? currentUser;
  const role = session?.user?.role;

  /**
   * Links to pages that require a signed-in user. Signed-out visitors are sent to the
   * sign-in page with callbackUrl set, so they land on the clicked page after logging in.
   */
  const protectedHref = (target: string) =>
    session ? target : `/auth/signin?callbackUrl=${encodeURIComponent(target)}`;

  return (
    <Navbar expand="lg" variant="dark" className="mm-navbar">
      <Container fluid className="px-5">
        <Navbar.Brand as={Link} href="/" id="navbar-home" aria-label="Manoa Maintenance home">
          <Tools size={30} />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="navbar-nav" />
        <Navbar.Collapse id="navbar-nav">
          <Nav className="me-auto justify-content-start gap-3">
            <Nav.Link
              as={Link}
              id="browse-reports-nav"
              href="/list"
              active={pathName === '/list'}
              className="mm-nav-link mm-btn-lift"
            >
              Browse Reports
            </Nav.Link>
            <Nav.Link
              as={Link}
              id="submit-report-nav"
              href={protectedHref('/submit')}
              active={pathName === '/submit'}
              className="mm-nav-link mm-btn-lift"
            >
              Submit Report
            </Nav.Link>
            <Nav.Link
              as={Link}
              id="campus-map-nav"
              href="/map"
              active={pathName === '/map'}
              className="mm-nav-link mm-btn-lift"
            >
              Campus Map
            </Nav.Link>
            <Nav.Link
              as={Link}
              id="dashboard-nav"
              href={protectedHref('/dashboard')}
              active={pathName === '/dashboard'}
              className="mm-nav-link mm-btn-lift"
            >
              My Dashboard
            </Nav.Link>
            <Nav.Link
              as={Link}
              id="feedback-nav"
              href="/feedback"
              active={pathName === '/feedback'}
              className="mm-nav-link mm-btn-lift"
            >
              Feedback
            </Nav.Link>
            {currentUser && role === 'ADMIN' && (
              <Nav.Link as={Link} id="admin-stuff-nav" href="/admin" active={pathName === '/admin'}>
                Admin
              </Nav.Link>
            )}
          </Nav>

          <Nav className="align-items-lg-center gap-4">
            <ThemeToggle />
            {status === 'loading' ? null : session ? (
              <>
                <NavDropdown
                  id="login-dropdown"
                  title={displayName}
                  align="end"
                  menuVariant="dark"
                  className="mm-nav-user"
                >
                  <NavDropdown.Item id="login-dropdown-sign-out" href="/api/auth/signout">
                    <BoxArrowRight /> Sign Out
                  </NavDropdown.Item>
                  <NavDropdown.Item id="login-dropdown-change-password" href="/auth/change-password">
                    <Lock /> Change Password
                  </NavDropdown.Item>
                </NavDropdown>
              </>
            ) : (
              <>
                <Link id="login-button" href="/auth/signin" className="btn mm-btn-login mm-btn-lift">
                  Login
                </Link>
                <Link id="signup-button" href="/auth/signup" className="btn mm-btn-signup mm-btn-lift">
                  Sign Up
                </Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavBar;
