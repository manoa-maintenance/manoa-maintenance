
'use client';

import { signOut } from 'next-auth/react';
import { Button, Card, Col, Container, Row } from 'react-bootstrap';
import './signout.css';

/** The sign out page. */
const SignOut = () => (
  <main id="signout-page" className="signout-page">
    <Container>
      <Row className="justify-content-center">
        <Col lg={5} md={7} sm={10} xs={12}>

          <Card className="signout-card">
            <Card.Body className="p-4 p-md-5 text-center">

              {/* Sign out icon */}
              <div className="signout-icon">
                <i className="bi bi-box-arrow-right" />
              </div>

              {/* Heading */}
              <h2>Signing Out?</h2>

              <p className="signout-subtitle">
                Are you sure you want to sign out of your
                Manoa Maintenance account?
              </p>

              {/* Buttons */}
              <Row className="g-3 mt-3">
                <Col>
                  <Button
                    href="/"
                    className="cancel-button"
                  >
                    Cancel
                  </Button>
                </Col>

                <Col>
                  <Button
                    className="signout-button"
                    onClick={() =>
                      signOut({
                        callbackUrl: '/',
                        redirect: true,
                      })
                    }
                  >
                    Sign Out
                  </Button>
                </Col>
              </Row>

              {/* Branding */}
              <p className="signout-branding">
                REPORT. REPAIR. IMPROVE.
              </p>

            </Card.Body>
          </Card>

        </Col>
      </Row>
    </Container>
  </main>
);

export default SignOut;
