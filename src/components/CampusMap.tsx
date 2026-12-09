'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import Link from 'next/link';
import L from 'leaflet';

type MapReport = {
  id: number;
  title: string;
  location: string;
  latitude: number;
  longitude: number;
};

// Fix missing marker icons in Next.js.
const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function SelectedReport({
  report,
  marker,
}: {
  report: MapReport | undefined;
  marker: React.RefObject<L.Marker | null>;
}) {
  const map = useMap();

  useEffect(() => {
    if (report) {
      map.setView([report.latitude, report.longitude], 18);
      marker.current?.openPopup();
    }
  }, [map, report, marker]);

  return null;
}

export default function CampusMap({
  reports,
  selectedReportId,
}: {
  reports: MapReport[];
  selectedReportId: number | null;
}) {
  const selectedReport = reports.find((report) => report.id === selectedReportId);
  const selectedMarker = useRef<L.Marker | null>(null);
  const center: [number, number] = [21.300563, -157.816147];

  const groupedReports = Object.values(
    reports.reduce<Record<string, MapReport[]>>((groups, report) => {
      const key = `${report.latitude},${report.longitude}`;

      if (!groups[key]) {
        groups[key] = [];
      }

      groups[key].push(report);
      return groups;
    }, {}),
  );

  return (
    <MapContainer
      center={center}
      zoom={17}
      scrollWheelZoom={true}
      style={{ height: '600px', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {groupedReports.map((group) => (
        <Marker
          key={`${group[0].latitude},${group[0].longitude}`}
          position={[group[0].latitude, group[0].longitude]}
          icon={markerIcon}
          ref={group.some((report) => report.id === selectedReportId) ? selectedMarker : undefined}
        >
          <Popup>
            <strong>
              {group.length} {group.length === 1 ? 'Report' : 'Reports'} at this location
            </strong>
            <div style={{ maxHeight: '250px', overflowY: 'auto', marginTop: '10px' }}>
              {group.map((report) => (
                <div key={report.id} style={{ marginBottom: '10px' }}>
                  <strong>{report.title}</strong>
                  <p style={{ marginBottom: '4px' }}>{report.location}</p>
                  <Link href={`/report/${report.id}`}>View Report</Link>
                </div>
              ))}
            </div>
          </Popup>
        </Marker>
      ))}
      <SelectedReport report={selectedReport} marker={selectedMarker} />
    </MapContainer>
  );
}
