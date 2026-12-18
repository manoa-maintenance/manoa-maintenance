'use client';

import { FormEvent, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { Alert, Badge, Button, Form, Spinner } from 'react-bootstrap';
import { ChatSquareText, Trash } from 'react-bootstrap-icons';
import { addComment, deleteComment } from '@/lib/reportActions';

export interface CommentView {
  id: number;
  body: string;
  /** Pre-formatted on the server so the server and browser render the same text. */
  createdLabel: string;
  /** True when the signed-in viewer wrote this comment. Only ever sent for the viewer's own comments. */
  isOwn: boolean;
  /** True when the viewer may delete it (they wrote it, or they are an admin). */
  canDelete: boolean;
}

interface CommentsPanelProps {
  reportId: number;
  signedIn: boolean;
  comments: CommentView[];
  callbackUrl: string;
}

const panelStyle = {
  backgroundColor: 'var(--mm-card)',
  border: '1px solid var(--mm-border)',
};

/** Anonymous comment thread on a report. Signed-in users can comment and delete what they're allowed to. */
const CommentsPanel = ({ reportId, signedIn, comments, callbackUrl }: CommentsPanelProps) => {
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = String(new FormData(event.currentTarget).get('body') ?? '');
    setError('');
    startTransition(async () => {
      const result = await addComment(reportId, body);
      if (result.error) {
        setError(result.error);
      } else {
        formRef.current?.reset();
      }
    });
  };

  const handleDelete = (commentId: number) => {
    if (!window.confirm('Delete this comment? This cannot be undone.')) return;
    setError('');
    startTransition(async () => {
      const result = await deleteComment(commentId);
      if (result.error) setError(result.error);
    });
  };

  return (
    <section className="mm-card rounded-3 p-4 mt-4" style={panelStyle}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="h4 fw-bold mb-1" style={{ color: 'var(--mm-primary)' }}>
            Comments
          </h2>
          <p className="text-muted small mb-0">Comments are posted anonymously.</p>
        </div>

        <Badge bg="success">{comments.length}</Badge>
      </div>

      <hr />

      {error && <Alert variant="danger">{error}</Alert>}

      {comments.length === 0 ? (
        <div className="d-flex align-items-start gap-3 py-3">
          <div className="mm-card rounded-3 p-3" style={{ backgroundColor: '#e9f0eb' }}>
            <ChatSquareText size={28} color="#146a4a" />
          </div>
          <div>
            <h3 className="h6 fw-bold mb-2">No comments yet</h3>
            <p className="text-muted small mb-0">Be the first to share an update about this issue.</p>
          </div>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3 mb-4">
          {comments.map((comment) => (
            <div key={comment.id} className="mm-card rounded-3 p-3" style={{ backgroundColor: 'var(--mm-background)' }}>
              <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                <div className="small text-muted">
                  <span className="fw-semibold" style={{ color: 'var(--mm-primary)' }}>
                    {comment.isOwn ? 'You' : 'Anonymous'}
                  </span>{' '}
                  · {comment.createdLabel}
                </div>
                {comment.canDelete && (
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => handleDelete(comment.id)}
                    disabled={isPending}
                    aria-label="Delete comment"
                    title="Delete comment"
                  >
                    <Trash aria-hidden="true" /> Delete
                  </Button>
                )}
              </div>
              <p className="mb-0" style={{ whiteSpace: 'pre-line' }}>
                {comment.body}
              </p>
            </div>
          ))}
        </div>
      )}

      {signedIn ? (
        <Form ref={formRef} onSubmit={handleSubmit} className="border-top pt-3">
          <Form.Group controlId="comment-body" className="mb-3">
            <Form.Label>Add a comment</Form.Label>
            <Form.Control
              name="body"
              as="textarea"
              rows={3}
              maxLength={500}
              required
              placeholder="Share an update or useful detail about this issue."
            />
          </Form.Group>
          <div className="d-flex justify-content-end">
            <Button type="submit" variant="success" disabled={isPending}>
              {isPending ? (
                <>
                  <Spinner animation="border" size="sm" /> Posting…
                </>
              ) : (
                'Post Comment'
              )}
            </Button>
          </div>
        </Form>
      ) : (
        <div className="border-top pt-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <span className="text-muted">Sign in to leave an anonymous comment.</span>
          <Link
            href={`/auth/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`}
            className="btn btn-success btn-sm"
          >
            Sign In
          </Link>
        </div>
      )}
    </section>
  );
};

export default CommentsPanel;
