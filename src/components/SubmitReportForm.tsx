'use client';

import { FormEvent, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Button,
  Col,
  Form,
  Row,
  Spinner,
  OverlayTrigger,
  Popover,
} from 'react-bootstrap';
import { InfoCircle } from 'react-bootstrap-icons';
import { ReportCategory } from '@prisma/client';
import { upload } from '@vercel/blob/client';
import { createReport } from '@/lib/reportActions';
import { reportCategoryLabels } from '@/lib/reportLabels';
import { campusLocations } from '@/lib/campusLocations';

const categories = Object.values(ReportCategory);
const sortedBuildings = [...campusLocations].sort((a, b) =>
  a.name.localeCompare(b.name),
);

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const ALLOWED_PHOTO_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

/** Form for submitting a new maintenance report. On success it opens the new report's page. */
const SubmitReportForm: React.FC = () => {
  const router = useRouter();
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();
  const [buildingSearch, setBuildingSearch] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState('');
  const [showBuildings, setShowBuildings] = useState(false);

  const filteredBuildings = sortedBuildings.filter((building) =>
    building.name.toLowerCase().includes(buildingSearch.toLowerCase()),
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    setError('');

    startTransition(async () => {
      try {
        const photo = formData.get('photo');

        if (photo instanceof File && photo.size > 0) {
          if (!ALLOWED_PHOTO_TYPES.includes(photo.type)) {
            setError('Photo must be a JPEG, PNG, WebP or GIF image.');
            return;
          }

          if (photo.size > MAX_PHOTO_BYTES) {
            setError('Photo must be 5 MB or smaller.');
            return;
          }

          const filename = `uploads/${crypto.randomUUID()}-${photo.name}`;

          const blob = await upload(filename, photo, {
            access: 'public',
            handleUploadUrl: '/api/upload',
          });

          formData.set('photoUrl', blob.url);
        }

        // Do not send the image through the Server Action.
        formData.delete('photo');

        const result = await createReport(formData);

        if (result.error) {
          setError(result.error);
        } else if (result.id) {
          router.push(`/report/${result.id}`);
        }
      } catch (err) {
        console.error('Report submission failed:', err);
        setError('Unable to submit report. Please try again.');
      }
    });
  };

  return (
    <section
      className="mm-card rounded-3 p-4"
      style={{
        backgroundColor: 'var(--mm-card)',
        border: '1px solid var(--mm-border)',
      }}
    >
      <div className="mb-3">
        <h2
          className="h4 fw-bold mb-1"
          style={{ color: 'var(--mm-primary)' }}
        >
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
              <Form.Control
                name="title"
                type="text"
                maxLength={100}
                required
              />
            </Form.Group>
          </Col>

          <Col md={6}>
            <div
              onBlur={(event) => {
                // Close the list when focus moves outside the building field.
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setShowBuildings(false);
                }
              }}
            >
            <Form.Group controlId="report-building">
              <Form.Label>
                Campus Building{' '}
                <OverlayTrigger
                  trigger="click"
                  placement="right"
                  rootClose
                  overlay={
                    <Popover id="building-info">
                      <Popover.Body>
                        For outdoor issues, select the nearest campus
                        building and specify the exact location in
                        Location Details.
                      </Popover.Body>
                    </Popover>
                  }
                >
                  <button
                    type="button"
                    className="border-0 bg-transparent p-0"
                    aria-label="Campus building information"
                    style={{
                      color: '#146a4a',
                      display: 'inline-flex',
                      alignItems: 'center',
                      verticalAlign: 'baseline',
                    }}
                  >
                    <InfoCircle size={16} />
                  </button>
                </OverlayTrigger>
              </Form.Label>

              <Form.Control
                type="text"
                placeholder="Search campus buildings..."
                value={buildingSearch}
                onChange={(event) => {
                  setBuildingSearch(event.target.value);
                  setSelectedBuilding('');
                  setShowBuildings(true);
                }}
                onFocus={() => setShowBuildings(true)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    setShowBuildings(false);
                  }
                }}
                autoComplete="off"
                required
              />

              <input
                type="hidden"
                name="building"
                value={selectedBuilding}
              />

              {showBuildings && (
                <div
                  className="border rounded bg-white mt-1"
                  style={{
                    maxHeight: '200px',
                    overflowY: 'auto',
                  }}
                  // Keep focus in the search box so the click reaches the item
                  // (Safari does not focus buttons on click, which would close the list first).
                  onMouseDown={(event) => event.preventDefault()}
                >
                  {filteredBuildings.length > 0 ? (
                    filteredBuildings.map((building) => (
                      <button
                        key={building.name}
                        type="button"
                        className="dropdown-item"
                        onClick={() => {
                          setBuildingSearch(building.name);
                          setSelectedBuilding(building.name);
                          setShowBuildings(false);
                        }}
                      >
                        {building.name}
                      </button>
                    ))
                  ) : (
                    <div className="p-2 text-muted">
                      No matching buildings found.
                    </div>
                  )}
                </div>
              )}
            </Form.Group>
            </div>
          </Col>

          <Col md={6}>
            <Form.Group controlId="report-location">
              <Form.Label>Location Details</Form.Label>
              <Form.Control
                name="location"
                type="text"
                maxLength={150}
                placeholder="e.g. 2nd floor, near the bathrooms"
                required
              />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="report-category">
              <Form.Label>Category</Form.Label>
              <Form.Select
                name="category"
                defaultValue=""
                required
              >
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
              <Form.Control
                name="photo"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
              />
              <Form.Text className="text-muted">
                JPEG, PNG, WebP or GIF, up to 5 MB.
              </Form.Text>
            </Form.Group>
          </Col>

          <Col xs={12}>
            <Form.Group controlId="report-description">
              <Form.Label>Description</Form.Label>
              <Form.Control
                name="description"
                as="textarea"
                rows={5}
                maxLength={1000}
                required
              />
            </Form.Group>
          </Col>
        </Row>

        <div className="d-flex justify-content-end mt-4">
          <Button
            type="submit"
            variant="success"
            className="mm-btn-lift"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Spinner animation="border" size="sm" /> Submitting...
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
