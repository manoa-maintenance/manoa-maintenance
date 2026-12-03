'use client';

import { FormEvent, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { ReportCategory } from '@prisma/client';
import { createReport } from '@/lib/reportActions';
import { reportCategoryLabels } from '@/lib/reportLabels';

const categories = Object.values(ReportCategory);

/** Form for submitting a new maintenance report. On success it opens the new report's page. */
const SubmitReportForm: React.FC = () => {
  const router = useRouter();
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError('');
    startTransition(async () => {
      const result = await createReport(formData);
      if (result.error) {
        setError(result.error);
      } else if (result.id) {
        router.push(`/report/${result.id}`);
      }
    });
  };

  return (
    <section
      className="rounded-3 p-4"
      style={{
        backgroundColor: '#fff',
        border: '1px solid #d9ded5',
      }}
    >
      <div className="mb-3">
        <h2 className="h4 fw-bold mb-1" style={{ color: '#07382e' }}>
          Report Details
        </h2>
        <p className="text-muted small mb-0">
          Describe the issue so facilities staff can find and fix it quickly.
        </p>
      </div>

      <hr />

      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleSubmit} encType="multipart/form-data">
        <Row className="g-3">
          <Col md={6}>
            <Form.Group controlId="report-title">
              <Form.Label>Title</Form.Label>
              <Form.Control name="title" type="text" maxLength={100} required />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="report-location">
              <Form.Label>Location</Form.Label>
              <Form.Control name="location" type="text" maxLength={200} placeholder="e.g. Hamilton Library, 2nd floor" required />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="report-category">
              <Form.Label>Category</Form.Label>
              <Form.Select name="category" defaultValue="" required>
                <option value="" disabled>
                  Choose a category
                </option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {reportCategoryLabels[category]}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="report-photo">
              <Form.Label>Photo (optional)</Form.Label>
              <Form.Control name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
              <Form.Text className="text-muted">JPEG, PNG, WebP or GIF, up to 5 MB.</Form.Text>
            </Form.Group>
          </Col>

          <Col xs={12}>
            <Form.Group controlId="report-description">
              <Form.Label>Description</Form.Label>
              <Form.Control name="description" as="textarea" rows={5} maxLength={1000} required />
            </Form.Group>
          </Col>
        </Row>

        <div className="d-flex justify-content-end mt-4">
          <Button type="submit" variant="success" disabled={isPending}>
            {isPending ? (
              <>
                <Spinner animation="border" size="sm" /> Submitting…
              </>
            ) : (
              'Submit Report'
            )}
          </Button>
        </div>
      </Form>
    </section>
  );
};

export default SubmitReportForm;
