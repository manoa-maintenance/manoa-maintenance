'use client';

import { Button, Col, Form, Row } from 'react-bootstrap';
import { ArrowRight } from 'react-bootstrap-icons';
import { ReportCategory, ReportStatus } from '@prisma/client';
import { reportCategoryLabels, reportStatusLabels } from '@/lib/reportLabels';

interface ReportFiltersProps {
  location: string;
  status: string;
  category: string;
  sort: string;
  /** Where the Add Report button goes. */
  addReportHref: string;
}

/** GET form for filtering and sorting the Browse Page, with the Add Report button. */
const ReportFilters = ({ location, status, category, sort, addReportHref }: ReportFiltersProps) => (
  <Form method="get" className="mb-0" role="search">
    <Row className="g-2 align-items-end">
      <Col md={3}>
        <Form.Group controlId="filter-location">
          <Form.Label>Location</Form.Label>
          <Form.Control type="text" name="location" defaultValue={location} placeholder="e.g. Sinclair Library" />
        </Form.Group>
      </Col>
      <Col md={3}>
        <Form.Group controlId="filter-category">
          <Form.Label>Category</Form.Label>
          <Form.Select name="category" defaultValue={category}>
            <option value="">All categories</option>
            {(Object.keys(reportCategoryLabels) as ReportCategory[]).map((value) => (
              <option key={value} value={value}>
                {reportCategoryLabels[value]}
              </option>
            ))}
          </Form.Select>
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
      <Col md={3}>
        <Form.Group controlId="filter-sort">
          <Form.Label>Sort by date</Form.Label>
          <Form.Select name="sort" defaultValue={sort}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </Form.Select>
        </Form.Group>
      </Col>
      <Col xs={12} className="d-flex flex-wrap gap-2 mt-2">
        <Button type="submit" variant="success" size="sm">
          Apply
        </Button>
        <Button href="/list" variant="outline-secondary" size="sm">
          Clear
        </Button>
        <Button href={addReportHref} variant="success" size="sm" className="ms-auto mm-btn-lift">
          Add Report <ArrowRight className="ms-1" />
        </Button>
      </Col>
    </Row>
  </Form>
);

export default ReportFilters;
