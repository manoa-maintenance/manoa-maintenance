'use client';

import { useState, useTransition } from 'react';
import { reportSpam } from '@/lib/reportActions';

type ReportSpamButtonProps = {
  reportId: number;
  initiallyReported: boolean;
};

const ReportSpamButton = ({
  reportId,
  initiallyReported,
}: ReportSpamButtonProps) => {
  const [reported, setReported] = useState(initiallyReported);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleReport = () => {
    setError('');

    startTransition(async () => {
      try {
        await reportSpam(reportId);
        setReported(true);
        setShowModal(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong.');
      }
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setShowModal(true)}
        disabled={reported || isPending}
        style={{
          padding: '6px 13px',
          borderRadius: '6px',
          border: reported ? '1px solid #dc3545' : '1px solid #dc3545',
          backgroundColor: reported ? '#dc3545' : 'white',
          color: reported ? 'white' : '#dc3545',
          cursor: reported ? 'default' : 'pointer',
          fontWeight: 500,
          transition: '0.2s',
        }}
      >
        {reported ? 'Spam Reported' : 'Report Spam'}
      </button>

      {error && (
        <p style={{ color: '#dc3545', marginTop: '8px', fontSize: '14px' }}>
          {error}
        </p>
      )}

      {showModal && (
        <div
          onClick={() => !isPending && setShowModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(220, 53, 69, 0.12)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: 'white',
              borderRadius: '26px',
              padding: '45px',
              width: '100%',
              maxWidth: '480px',
              textAlign: 'center',
              boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
            }}
          >
            <h2
              style={{
                fontSize: '28px',
                fontWeight: 700,
                color: '#212529',
                marginBottom: '12px',
              }}
            >
              Report Spam?
            </h2>

            <p
              style={{
                fontSize: '18px',
                color: '#777',
                lineHeight: 1.6,
                marginBottom: '30px',
              }}
            >
              Are you sure you want to report this post as spam?
            </p>

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '16px',
              }}
            >
              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={isPending}
                style={{
                  flex: 1,
                  padding: '13px',
                  borderRadius: '8px',
                  border: '1px solid #dc3545',
                  backgroundColor: 'white',
                  color: '#dc3545',
                  fontSize: '18px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleReport}
                disabled={isPending}
                style={{
                  flex: 1,
                  padding: '13px',
                  borderRadius: '8px',
                  border: '1px solid #dc3545',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  fontSize: '18px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {isPending ? 'Reporting...' : 'Report Spam'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ReportSpamButton;
