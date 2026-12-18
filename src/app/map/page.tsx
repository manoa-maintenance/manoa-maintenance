import { Container } from 'react-bootstrap';
import MapLoader from '@/components/MapLoader';
import { prisma } from '@/lib/prisma';

type MapPageProps = {
  searchParams: Promise<{ report?: string }>;
};

export default async function MapPage({ searchParams }: MapPageProps) {
  const { report } = await searchParams;
  const selectedReportId = report ? Number(report) : null;

  // Only retrieve reports with coordinates that are not resolved.
  const reports = await prisma.maintenanceReport.findMany({
    where: {
      latitude: { not: null },
      longitude: { not: null },
      status: { not: 'RESOLVED' },
    },
    select: {
      id: true,
      title: true,
      location: true,
      latitude: true,
      longitude: true,
    },
  });

  // Prepare the unresolved reports for the Campus Map.
  const mapReports = reports.map((report) => ({
    id: report.id,
    title: report.title,
    location: report.location,
    latitude: report.latitude!,
    longitude: report.longitude!,
  }));

  return (
    <main style={{ backgroundColor: 'var(--mm-background)', minHeight: '100vh' }}>
      <div
        style={{
          backgroundColor: 'var(--mm-primary)',
          color: '#fff',
          padding: '48px 0',
        }}
      >
        <Container>
          <div
            style={{
              fontSize: '12px',
              letterSpacing: '2px',
              fontWeight: 600,
              color: '#e8df99',
              marginBottom: '12px',
            }}
          >
            MANOA MAINTENANCE / CAMPUS MAP
          </div>

          <h1 className="fw-bold mb-2" style={{ fontSize: '42px' }}>
            Campus Maintenance Map
          </h1>

          <p className="mb-0" style={{ color: '#d1dfd9' }}>
            Easily visualize where unresolved reports are located across campus.
          </p>
        </Container>
      </div>

      <Container className="py-5">
        <MapLoader reports={mapReports} selectedReportId={selectedReportId} />
      </Container>
    </main>
  );
}
