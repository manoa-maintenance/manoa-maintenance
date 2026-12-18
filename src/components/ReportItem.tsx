import Link from 'next/link';
import { Badge } from 'react-bootstrap';
import { MaintenanceReport } from '@prisma/client';
import FavoriteButton from '@/components/FavoriteButton';
import StatusSelect from '@/components/StatusSelect';
import { reportStatusLabels, reportStatusVariants } from '@/lib/reportLabels';
import CategoryIcon from '@/components/CategoryIcon';
import UpvoteButton from '@/components/UpvoteButton';

type ReportItemProps = MaintenanceReport & {
  /** Adds a star cell at the end of the row. Only the Browse table turns this on. */
  showFavorite?: boolean;
  initiallyFavorited?: boolean;
  /** Replaces the status badge with an editable dropdown. */
  isAdmin?: boolean;
  /** Adds a "Spam Reports" cell at the end of the row. Only the admin spam table sets this. */
  spamCount?: number;
  /** Adds an "upvotes" cell before the favorite star. Only the Browse table sets this. */
  showUpvote?: boolean;
  upvoteCount?: number;
  initiallyUpvoted?: boolean;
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
  showUpvote = false,
  upvoteCount = 0,
  initiallyUpvoted = false,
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
    {showUpvote && (
      <td className="text-center">
        <UpvoteButton reportId={id} initialCount={upvoteCount} initiallyUpvoted={initiallyUpvoted} compact />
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
