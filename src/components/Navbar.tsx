'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { Container, Nav, Navbar, NavDropdown } from 'react-bootstrap';
import { BoxArrowRight, Lock, Tools } from 'react-bootstrap-icons';

const NavBar: React.FC = () => {
  const { data: session, status } = useSession();
  const pathName = usePathname();
  const currentUser = session?.user?.email;
  const displayName = session?.user?.name ?? currentUser;
  const userWithRole = session?.user as { email: string; randomKey: string } | undefined;
  const role = userWithRole?.randomKey;

  return (
    <Navbar expand="lg" variant="dark" className="mm-navbar">
      <Container fluid className="px-5">
        <Navbar.Brand as={Link} href="/" id="navbar-home" aria-label="Manoa Maintenance home">
          <Tools size={30} />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="navbar-nav" />
        <Navbar.Collapse id="navbar-nav">
          <Nav className="me-auto justify-content-start">
            {currentUser && role === 'ADMIN' && (
              <Nav.Link id="admin-stuff-nav" href="/admin" active={pathName === '/admin'}>
                Admin
              </Nav.Link>
            )}
          </Nav>

          <Nav className="align-items-lg-center gap-4">
            {status === 'loading' ? null : session ? (
              <>
                <Nav.Link
                  as={Link}
                  id="view-reports-nav"
                  href="#"
                  active={pathName === '/list'}
                  className="mm-nav-reports"
                >
                  <Image
                    src="/report_icon.svg"
                    alt=""
                    width={36}
                    height={36}
                    className="mm-nav-icon"
                  />
                  View Reports
                </Nav.Link>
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
                <Link id="login-button" href="/auth/signin" className="btn mm-btn-login">
                  Login
                </Link>
                <Link id="signup-button" href="/auth/signup" className="btn mm-btn-signup">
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
