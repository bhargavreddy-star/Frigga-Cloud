import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  ExternalLink,
  Calendar,
  MapPin,
  Briefcase,
  DollarSign,
  Pencil,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { APPLICATION_STATUSES, formatDate } from '../utils/dateUtils';

const ApplicationDetailModal = ({ application, onClose, onStatusChange }) => {
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!application) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [application, onClose]);

  if (!application) return null;

  const handleQuickStatus = async (e) => {
    const nextStatus = e.target.value;
    if (!onStatusChange || nextStatus === application.status) return;
    setUpdatingStatus(true);
    try {
      await onStatusChange(application._id, nextStatus);
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 id="detail-title" className="card-title" style={{ fontSize: '1.1rem' }}>
              {application.jobRole}
            </h3>
            <p className="card-subtitle" style={{ marginTop: 2 }}>
              {application.companyName}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <StatusBadge status={application.status} />
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close application details"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          <div className="detail-grid">
            <div>
              <div className="detail-item-label">Job Type</div>
              <div className="detail-item-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Briefcase size={15} color="#64748b" />
                <span>{application.jobType}</span>
              </div>
            </div>

            <div>
              <div className="detail-item-label">Applied Date</div>
              <div className="detail-item-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={15} color="#64748b" />
                <span>{formatDate(application.applicationDate)}</span>
              </div>
            </div>

            <div>
              <div className="detail-item-label">Location</div>
              <div className="detail-item-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={15} color="#64748b" />
                <span>{application.location || 'Not specified'}</span>
              </div>
            </div>

            <div>
              <div className="detail-item-label">Salary / Package</div>
              <div className="detail-item-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <DollarSign size={15} color="#64748b" />
                <span>{application.salary || 'Not specified'}</span>
              </div>
            </div>
          </div>

          {application.jobPostingUrl && (
            <div style={{ marginBottom: 18 }}>
              <div className="detail-item-label">Job Posting URL</div>
              <a
                href={application.jobPostingUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  color: '#2563eb',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  wordBreak: 'break-all',
                }}
              >
                <span>{application.jobPostingUrl}</span>
                <ExternalLink size={14} style={{ flexShrink: 0 }} />
              </a>
            </div>
          )}

          <div style={{ marginBottom: 18 }}>
            <div className="detail-item-label">Job Description</div>
            <div className="detail-text-block">
              {application.jobDescription || 'No job description added.'}
            </div>
          </div>

          <div>
            <div className="detail-item-label">Notes</div>
            <div className="detail-text-block">
              {application.notes || 'No personal notes added.'}
            </div>
          </div>

          {onStatusChange && (
            <div
              style={{
                marginTop: 18,
                paddingTop: 14,
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <label htmlFor="quick-status-select" className="detail-item-label" style={{ marginBottom: 0 }}>
                Quick Status Update
              </label>
              <select
                id="quick-status-select"
                className="filter-select"
                value={application.status}
                onChange={handleQuickStatus}
                disabled={updatingStatus}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <Link
            to={`/applications/${application._id}/edit`}
            className="btn btn-primary"
            onClick={onClose}
          >
            <Pencil size={15} />
            <span>Edit Application</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetailModal;
