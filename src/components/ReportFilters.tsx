'use client';

import { Button, Col, Form, Row } from 'react-bootstrap';
import { ReportStatus } from '@prisma/client';
import { reportStatusLabels } from '@/lib/reportLabels';

interface ReportFiltersProps {
  location: string;
  status: string;
  /** Where the Add Report button goes. */
  addReportHref: string;
}

/** GET form for filtering the Browse Page by location and status, with the Add Report button. */
const ReportFilters = ({ location, status, addReportHref }: ReportFiltersProps) => (
  <Form method="get" className="mb-4" role="search">
    <Row className="g-2 align-items-end">
      <Col md={5}>
        <Form.Group controlId="filter-location">
          <Form.Label>Location</Form.Label>
          <Form.Control type="text" name="location" defaultValue={location} placeholder="e.g. Sinclair Library" />
        </Form.Group>
      </Col>
      <Col md={3}>
        <Form.Group controlId="filter-status">
          <Form.Label>Status</Form.Label>
          <Form.Select name="status" defaultValue={status}>
            <option value="">All statuses</option>
            {(Object.keys(reportStatusLabels) as ReportStatus[]).map((value) => (
              <option key={value} value={value}>
                {reportStatusLabels[value]}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
      </Col>
      <Col md={4} className="d-flex flex-wrap gap-2">
        <Button type="submit" className="btn-mm-green">
          Apply
        </Button>
        <Button href="/list" variant="outline-secondary">
          Clear
        </Button>
        <Button href={addReportHref} className="btn-mm-green ms-auto">
          Add Report
        </Button>
      </Col>
    </Row>
  </Form>
);

export default ReportFilters;
