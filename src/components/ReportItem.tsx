import Link from 'next/link';
import { Badge } from 'react-bootstrap';
import { MaintenanceReport } from '@prisma/client';
import FavoriteButton from '@/components/FavoriteButton';
import StatusSelect from '@/components/StatusSelect';
import { reportStatusLabels, reportStatusVariants } from '@/lib/reportLabels';
import CategoryIcon from '@/components/CategoryIcon';

type ReportItemProps = MaintenanceReport & {
  /** Adds a star cell at the end of the row. Only the Browse table turns this on. */
  showFavorite?: boolean;
  initiallyFavorited?: boolean;
  /** Replaces the status badge with an editable dropdown. */
  isAdmin?: boolean;
  /** Adds a "Spam Reports" cell at the end of the row. Only the admin spam table sets this. */
  spamCount?: number;
};

/** Renders a single row in the Browse and Favorites tables. Title links to the report details page. */
const ReportItem = ({
  id,
  title,
  location,
  latitude,
  longitude,
  category,
  status,
  createdAt,
  showFavorite = false,
  initiallyFavorited = false,
  isAdmin = false,
  spamCount,
}: ReportItemProps) => (
  <tr>
    <td>
      <Link href={`/report/${id}`}>{title}</Link>
    </td>
    <td><CategoryIcon category={category} /></td>
    <td>
      {latitude !== null && longitude !== null ? (
        <Link href={`/map?report=${id}`}>{location}</Link>
      ) : (
        location
      )}
    </td>
    <td>
      {isAdmin ? (
        <StatusSelect reportId={id} status={status} />
      ) : (
        <Badge bg={reportStatusVariants[status]}>{reportStatusLabels[status]}</Badge>
      )}
    </td>
    <td>{createdAt.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
    {spamCount !== undefined && (
      <td>
        <Badge bg="danger">
          {spamCount} {spamCount === 1 ? 'Report' : 'Reports'}
        </Badge>
      </td>
    )}
    {showFavorite && (
      <td className="text-center">
        <FavoriteButton reportId={id} initiallyFavorited={initiallyFavorited} compact />
      </td>
    )}
  </tr>
);

export default ReportItem;
