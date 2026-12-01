
'use client';

import { signIn } from 'next-auth/react';
import { Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import './signin.css';

/**
 * Returns the callbackUrl query parameter if it is a path inside this site, otherwise /list.
 * Only same-site relative paths are allowed to prevent open redirects.
 */
const getSafeCallbackUrl = (): string => {
  const fallback = '/list';
  try {
    const callbackUrl = new URLSearchParams(window.location.search).get('callbackUrl');
    if (callbackUrl && callbackUrl.startsWith('/') && !callbackUrl.startsWith('//')) {
      return callbackUrl;
    }
  } catch {
    // Fall through to the default if the query string cannot be read.
  }
  return fallback;
};

/** The sign in page. */
const SignIn = () => {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    await signIn('credentials', {
      callbackUrl: getSafeCallbackUrl(),
      email,
      password,
    });
  };

  return (
    <main className="signin-page">
      <Container>
        <Row className="align-items-center justify-content-center">

          {/* Left side branding */}
          <Col lg={6} md={12} className="signin-branding">
            <i className="bi bi-tools branding-icon" />

            <h1>
              Manoa
              <br />
              Maintenance
            </h1>

            <h4>REPORT. REPAIR. IMPROVE.</h4>

            <p>
              Help build a better campus, one maintenance
              report at a time.
            </p>
          </Col>

          {/* Right side sign in form */}
          <Col lg={5} md={8} xs={12}>
            <Card className="signin-card">
              <Card.Body className="p-4 p-md-5">

                <h2>Welcome Back!</h2>

                <p className="signin-subtitle">
                  Sign in to your maintenance account.
                </p>

                <Form method="post" onSubmit={handleSubmit}>

                  <Form.Group
                    controlId="formBasicEmail"
                    className="mb-3"
                  >
                    <Form.Label>Email Address</Form.Label>

                    <Form.Control
                      name="email"
                      type="email"
                      placeholder="Enter your email"
                      autoComplete="email"
                      required
                    />
                  </Form.Group>

                  <Form.Group
                    controlId="formBasicPassword"
                    className="mb-4"
                  >
                    <Form.Label>Password</Form.Label>

                    <Form.Control
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                    />
                  </Form.Group>

                  <Button
                    type="submit"
                    className="signin-button"
                  >
                    Sign In
                  </Button>

                </Form>

                <div className="signup-text">
                  Don&apos;t have an account?{' '}
                  <a href="/auth/signup">Sign Up</a>
                </div>

              </Card.Body>
            </Card>
          </Col>

        </Row>
      </Container>
    </main>
  );
};

export default SignIn;
