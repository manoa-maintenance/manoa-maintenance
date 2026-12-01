'use client';

import { FormEvent, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, Card, Col, Container, Form, Row, Spinner } from 'react-bootstrap';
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
    <Container className="py-3">
      <Row className="justify-content-center">
        <Col xs={12} md={8} lg={6}>
          <h2 className="text-center mb-3">Submit a Maintenance Report</h2>
          <Card>
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={handleSubmit} encType="multipart/form-data">
                <Form.Group className="mb-3" controlId="report-title">
                  <Form.Label>Title</Form.Label>
                  <Form.Control name="title" type="text" maxLength={100} required />
                </Form.Group>
                <Form.Group className="mb-3" controlId="report-location">
                  <Form.Label>Location</Form.Label>
                  <Form.Control name="location" type="text" maxLength={200} placeholder="e.g. Hamilton Library, 2nd floor" required />
                </Form.Group>
                <Form.Group className="mb-3" controlId="report-category">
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
                <Form.Group className="mb-3" controlId="report-description">
                  <Form.Label>Description</Form.Label>
                  <Form.Control name="description" as="textarea" rows={4} maxLength={1000} required />
                </Form.Group>
                <Form.Group className="mb-4" controlId="report-photo">
                  <Form.Label>Photo (optional)</Form.Label>
                  <Form.Control name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
                  <Form.Text className="text-muted">JPEG, PNG, WebP or GIF, up to 5 MB.</Form.Text>
                </Form.Group>
                <Button type="submit" variant="primary" disabled={isPending} className="w-100">
                  {isPending ? (
                    <>
                      <Spinner animation="border" size="sm" /> Submitting…
                    </>
                  ) : (
                    'Submit Report'
                  )}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default SubmitReportForm;
