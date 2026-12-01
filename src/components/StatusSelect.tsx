'use client';

import { useState, useTransition } from 'react';
import { ReportStatus } from '@prisma/client';
import { updateReportStatus } from '@/lib/reportActions';
import { reportStatusLabels } from '@/lib/reportLabels';

interface StatusSelectProps {
  reportId: number;
  status: ReportStatus;
}

/** Admin-only dropdown for changing a report's status. The server action re-checks the role. */
const StatusSelect = ({ reportId, status }: StatusSelectProps) => {
  const [value, setValue] = useState<ReportStatus>(status);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const next = event.target.value as ReportStatus;
    const previous = value;
    setError(null);
    setValue(next);
    startTransition(async () => {
      try {
        await updateReportStatus(reportId, next);
      } catch (e) {
        setValue(previous);
        setError(e instanceof Error ? e.message : 'Could not update this report.');
      }
    });
  };

  return (
    <div>
      <select
        className="form-select form-select-sm"
        aria-label="Report status"
        value={value}
        onChange={handleChange}
        disabled={isPending}
        style={{ minWidth: '9.5rem' }}
      >
        {(Object.keys(reportStatusLabels) as ReportStatus[]).map((option) => (
          <option key={option} value={option}>
            {reportStatusLabels[option]}
          </option>
        ))}
      </select>
      {error && <div className="text-danger small mt-1">{error}</div>}
    </div>
  );
};

export default StatusSelect;
