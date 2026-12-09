'use client';

import dynamic from 'next/dynamic';

type MapReport = {
  id: number;
  title: string;
  location: string;
  latitude: number;
  longitude: number;
};

const CampusMap = dynamic(() => import('@/components/CampusMap'), {
  ssr: false,
  loading: () => <p>Loading campus map...</p>,
});

export default function MapLoader({
  reports,
  selectedReportId,
}: {
  reports: MapReport[];
  selectedReportId: number | null;
}) {
  return <CampusMap reports={reports} selectedReportId={selectedReportId} />;
}
