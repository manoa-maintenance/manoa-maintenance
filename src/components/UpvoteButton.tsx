'use client';

import { useState, useTransition } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from 'react-bootstrap';
import { HandThumbsUp, HandThumbsUpFill } from 'react-bootstrap-icons';
import { toggleUpvote } from '@/lib/reportActions';

interface UpvoteButtonProps {
  reportId: number;
  initialCount: number;
  initiallyUpvoted: boolean;
  /** Smaller button for table rows. */
  compact?: boolean;
}

/** Thumbs-up that says "I had this problem too". Signed-out visitors are sent to sign in first. */
const UpvoteButton = ({ reportId, initialCount, initiallyUpvoted, compact = false }: UpvoteButtonProps) => {
  const { data: session } = useSession();
  const router = useRouter();
  const [upvoted, setUpvoted] = useState(initiallyUpvoted);
  const [count, setCount] = useState(initialCount);
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    if (!session) {
      router.push(`/auth/signin?callbackUrl=${encodeURIComponent(`/report/${reportId}`)}`);
      return;
    }
    startTransition(async () => {
      const result = await toggleUpvote(reportId);
      setUpvoted(result.upvoted);
      setCount(result.count);
    });
  };

  const label = upvoted ? 'Remove my upvote' : 'I had this problem too';
  const Icon = upvoted ? HandThumbsUpFill : HandThumbsUp;

  if (compact) {
    return (
      <Button
        variant="link"
        onClick={handleClick}
        disabled={isPending}
        aria-pressed={upvoted}
        aria-label={`${label} (${count} upvotes)`}
        title={label}
        className="p-0 d-inline-flex align-items-center gap-1 text-decoration-none"
        style={{ color: 'var(--mm-primary)' }}
      >
        <Icon size={16} aria-hidden="true" />
        <span>{count}</span>
      </Button>
    );
  }

  return (
    <Button
      variant={upvoted ? 'success' : 'outline-success'}
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={upvoted}
      className="d-inline-flex align-items-center gap-2 mm-btn-lift"
    >
      <Icon aria-hidden="true" />
      {upvoted ? 'Upvoted' : 'I had this too'} <span className="fw-bold">({count})</span>
    </Button>
  );
};

export default UpvoteButton;
