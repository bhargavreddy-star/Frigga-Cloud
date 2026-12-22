import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  ExternalLink,
  Calendar,
  MapPin,
  Briefcase,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import { applicationsAPI, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadDetail = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await applicationsAPI.getById(id);
        if (isMounted) setApplication(data.application);
      } catch (err) {
        if (isMounted) {
          setError(extractErrorMessage(err, 'Unable to load application details.'));
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadDetail();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await applicationsAPI.remove(id);
      showToast('Application deleted successfully.');
      navigate('/applications');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete application.'), 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <span>Loading application details...</span>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="card">
        <div className="card-body">
          <div className="alert-banner alert-error">
            <AlertCircle size={18} />
            <span>{error || 'Job application not found.'}</span>
          </div>
          <Link to="/applications" className="btn btn-secondary">
            <ArrowLeft size={15} />
            <span>Back to Applications</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <Link to="/applications" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} />
          <span>Back to Applications</span>
        </Link>

        <div style={{ display: 'flex', gap: 10 }}>
          <Link to={`/applications/${application._id}/edit`} className="btn btn-secondary btn-sm">
            <Pencil size={15} />
            <span>Edit</span>
          </Link>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ fontSize: '1.2rem' }}>
              {application.jobRole}
            </h2>
            <p className="card-subtitle">{application.companyName}</p>
          </div>
          <StatusBadge status={application.status} />
        </div>

        <div className="card-body">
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
                  fontSize: '0.9rem',
                  wordBreak: 'break-all',
                }}
              >
                <span>{application.jobPostingUrl}</span>
                <ExternalLink size={14} />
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
            <div className="detail-item-label">Personal Notes</div>
            <div className="detail-text-block">
              {application.notes || 'No personal notes added.'}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Delete Application"
        message={`Are you sure you want to delete your ${application.jobRole} application at ${application.companyName}? This action cannot be undone.`}
        confirmLabel="Delete Application"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setConfirmOpen(false)}
      />
    </div>
  );
};

export default ApplicationDetail;
