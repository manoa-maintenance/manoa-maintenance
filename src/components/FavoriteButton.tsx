'use client';

import { useState, useTransition } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from 'react-bootstrap';
import { Star, StarFill } from 'react-bootstrap-icons';
import { toggleFavorite } from '@/lib/reportActions';

interface FavoriteButtonProps {
  reportId: number;
  initiallyFavorited: boolean;
  /** Icon-only button for tables. */
  compact?: boolean;
}

/** Star icon that favorites or unfavorites a report. Signed-out visitors are sent to sign in first. */
const FavoriteButton = ({ reportId, initiallyFavorited, compact = false }: FavoriteButtonProps) => {
  const { data: session } = useSession();
  const router = useRouter();
  const [favorited, setFavorited] = useState(initiallyFavorited);
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    if (!session) {
      router.push(`/auth/signin?callbackUrl=${encodeURIComponent(`/report/${reportId}`)}`);
      return;
    }
    startTransition(async () => {
      const result = await toggleFavorite(reportId);
      setFavorited(result.favorited);
    });
  };

  const label = favorited ? 'Remove from favorites' : 'Add to favorites';

  if (compact) {
    return (
      <Button
        variant="link"
        onClick={handleClick}
        disabled={isPending}
        aria-pressed={favorited}
        aria-label={label}
        title={label}
        className="p-0 text-warning"
      >
        {favorited ? <StarFill size={18} aria-hidden="true" /> : <Star size={18} aria-hidden="true" />}
      </Button>
    );
  }

  return (
    <Button
      variant="outline-warning"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={favorited}
      aria-label={label}
      className="d-inline-flex align-items-center gap-2"
    >
      {favorited ? <StarFill aria-hidden="true" /> : <Star aria-hidden="true" />}
      {favorited ? 'Favorited' : 'Favorite'}
    </Button>
  );
};

export default FavoriteButton;
