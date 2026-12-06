'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteReport } from '@/lib/reportActions';
import Image from 'next/image';

type DeleteReportButtonProps = {
  reportId: number;
};

const DeleteReportButton = ({ reportId }: DeleteReportButtonProps) => {
  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleDelete = async () => {
    setDeleting(true);
    setError('');

    try {
      await deleteReport(reportId);
      router.push('/list');
      router.refresh();
    } catch {
      setError('Unable to delete this report. Please try again.');
      setDeleting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-outline-danger"
        onClick={() => setShowModal(true)}
      >
        Remove Spam
      </button>

      {showModal && (
        <div className="delete-modal-overlay">
          <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
          >

            <div className="modal-body text-center p-4"></div>
            <Image
            src="/trash_icon.png"
            alt="Delete"
            width={90}
            height={80}
            unoptimized
            className="delete-icon"
            />

            <h2 id="delete-modal-title">Delete Report?</h2>

            <p>
              This report will be permanently deleted and cannot be recovered.
            </p>

            {error && <p className="text-danger">{error}</p>}

            <div className="delete-modal-buttons">
              <button
                type="button"
                className="btn btn-outline-danger"
                onClick={() => setShowModal(false)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DeleteReportButton;
