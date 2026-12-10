
'use client';

import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import {
  Card,
  Col,
  Container,
  Button,
  Form,
  Row,
  Alert,
} from 'react-bootstrap';
import { useState } from 'react';
import { createUser } from '@/lib/dbActions';
import './signup.css';

type SignUpForm = {
  email: string;
  password: string;
  confirmPassword: string;
};

/** The sign up page. */
const SignUp = () => {
  const [error, setError] = useState('');

  const validationSchema = Yup.object().shape({
    email: Yup.string()
      .required('Email is required')
      .email('Email is invalid'),

    password: Yup.string()
      .required('Password is required')
      .min(6, 'Password must be at least 6 characters')
      .max(40, 'Password must not exceed 40 characters'),

    confirmPassword: Yup.string()
      .required('Confirm Password is required')
      .oneOf(
        [Yup.ref('password'), ''],
        'Confirm Password does not match',
      ),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SignUpForm>({
    resolver: yupResolver(validationSchema),
  });

  const onSubmit = async (data: SignUpForm) => {
    setError('');

    try {
      await createUser(data);

      // Sign in after creating the account.
      await signIn('credentials', {
        callbackUrl: '/dashboard',
        email: data.email,
        password: data.password,
      });
    } catch {
      setError(
        'Unable to create your account. Please try again.',
      );
    }
  };

  return (
    <main className="signup-page">
      <Container>
        <Row className="align-items-center justify-content-center">

          {/* Left side branding */}
          <Col lg={6} md={12} className="signup-branding">

            <i className="bi bi-tools signup-branding-icon" />

            <h1>
              Manoa
              <br />
              Maintenance
            </h1>

            <h4>REPORT. REPAIR. IMPROVE.</h4>

            <p>
              Join our community and help build a better
              campus, one maintenance report at a time.
            </p>

          </Col>

          {/* Right side registration form */}
          <Col lg={5} md={8} xs={12}>
            <Card className="signup-card">
              <Card.Body className="p-4 p-md-5">

                <h2>Create an Account</h2>

                <p className="signup-subtitle">
                  Get started with Manoa Maintenance.
                </p>

                {error && (
                  <Alert variant="danger">
                    {error}
                  </Alert>
                )}

                <Form
                  noValidate
                  onSubmit={handleSubmit(onSubmit)}
                >

                  {/* Email */}
                  <Form.Group
                    controlId="signupEmail"
                    className="mb-3"
                  >
                    <Form.Label>
                      Email Address
                    </Form.Label>

                    <Form.Control
                      type="email"
                      placeholder="Enter your email"
                      autoComplete="email"
                      {...register('email')}
                      isInvalid={!!errors.email}
                    />

                    <Form.Control.Feedback type="invalid">
                      {errors.email?.message}
                    </Form.Control.Feedback>
                  </Form.Group>

                  {/* Password */}
                  <Form.Group
                    controlId="signupPassword"
                    className="mb-3"
                  >
                    <Form.Label>Password</Form.Label>

                    <Form.Control
                      type="password"
                      placeholder="Create a password"
                      autoComplete="new-password"
                      {...register('password')}
                      isInvalid={!!errors.password}
                    />

                    <Form.Control.Feedback type="invalid">
                      {errors.password?.message}
                    </Form.Control.Feedback>

                    <Form.Text className="signup-password-hint">
                      Password must be at least 6 characters.
                    </Form.Text>
                  </Form.Group>

                  {/* Confirm password */}
                  <Form.Group
                    controlId="signupConfirmPassword"
                    className="mb-4"
                  >
                    <Form.Label>
                      Confirm Password
                    </Form.Label>

                    <Form.Control
                      type="password"
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      {...register('confirmPassword')}
                      isInvalid={!!errors.confirmPassword}
                    />

                    <Form.Control.Feedback type="invalid">
                      {errors.confirmPassword?.message}
                    </Form.Control.Feedback>
                  </Form.Group>

                  {/* Register and reset buttons */}
                  <Row className="g-3">
                    <Col xs={8}>
                      <Button
                        type="submit"
                        className="signup-button"
                        disabled={isSubmitting}
                      >
                        {isSubmitting
                          ? 'Creating Account...'
                          : 'Create Account'}
                      </Button>
                    </Col>

                    <Col xs={4}>
                      <Button
                        type="button"
                        className="signup-reset-button"
                        disabled={isSubmitting}
                        onClick={() => {
                          reset();
                          setError('');
                        }}
                      >
                        Reset
                      </Button>
                    </Col>
                  </Row>

                </Form>

                {/* Sign in link */}
                <div className="signup-login-text">
                  Already have an account?{' '}
                  <a href="/auth/signin">Sign In</a>
                </div>

              </Card.Body>
            </Card>
          </Col>

        </Row>
      </Container>
    </main>
  );
};

export default SignUp;
