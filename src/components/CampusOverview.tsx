import { ProgressBar } from 'react-bootstrap';
import { CheckCircle, Clipboard, Clock, Tools } from 'react-bootstrap-icons';

export type CampusCounts = {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
};

type StatCardProps = {
  label: string;
  value: number;
  color: string;
  icon: React.ReactNode;
};

const StatCard = ({ label, value, color, icon }: StatCardProps) => (
  <div className="mm-card mm-card-hover rounded-3 p-3 h-100" style={{ backgroundColor: 'var(--mm-card)', border: '1px solid var(--mm-border)' }}>
    <div className="d-flex justify-content-between align-items-center mb-2">
      <span className="text-muted">{label}</span>
      {icon}
    </div>
    <div className="fw-bold" style={{ fontSize: '2rem', color }}>
      {value}
    </div>
  </div>
);

/** Campus-wide counts of every report, shown above the filters. Not affected by filters. */
const CampusOverview = ({ total, pending, inProgress, resolved }: CampusCounts) => {
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  return (
    <section className="mm-card mm-section rounded-3 p-4 mb-4" style={{ backgroundColor: 'var(--mm-section-bg)', border: '1px solid var(--mm-border)' }}>
      <h2 className="h4 fw-bold mb-1" style={{ color: 'var(--mm-primary)' }}>
        Campus Maintenance Overview
      </h2>
      <p className="text-muted small mb-3">Keeping our campus clean, safe, and functional.</p>

      <div className="row g-3">
        <div className="col-6 col-lg-3">
          <StatCard label="Total Reports" value={total} color="#4a5a66" icon={<Clipboard color="#4a5a66" />} />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard label="Pending" value={pending} color="#c26a00" icon={<Clock color="#c26a00" />} />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard label="In Progress" value={inProgress} color="#1d5fc4" icon={<Tools color="#1d5fc4" />} />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard label="Resolved" value={resolved} color="#1e7a3c" icon={<CheckCircle color="#1e7a3c" />} />
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mt-4 mb-2">
        <span className="fw-semibold" style={{ color: 'var(--mm-primary)' }}>Campus resolution rate</span>
        <span className="fw-bold" style={{ color: 'var(--mm-primary)' }}>{resolutionRate}%</span>
      </div>
      <ProgressBar now={resolutionRate} variant="success" style={{ height: '8px' }} aria-label="Campus resolution rate" />
    </section>
  );
};

export default CampusOverview;
