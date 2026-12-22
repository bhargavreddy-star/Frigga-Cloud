import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { applicationsAPI, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ApplicationForm from '../components/ApplicationForm';

const EditApplication = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadApplication = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const { data } = await applicationsAPI.getById(id);
        if (isMounted) {
          setApplication(data.application);
        }
      } catch (err) {
        if (isMounted) {
          setLoadError(
            extractErrorMessage(err, 'Unable to load the requested application.')
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadApplication();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      await applicationsAPI.update(id, payload);
      showToast(`Updated ${payload.jobRole} at ${payload.companyName}.`);
      navigate('/applications');
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to update job application.');
      setServerError(message);
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Link to="/applications" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} />
          <span>Back to Applications</span>
        </Link>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Edit Application</h2>
            <p className="card-subtitle">
              {application
                ? `${application.companyName} — ${application.jobRole}`
                : 'Update job application details'}
            </p>
          </div>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <span>Loading application details...</span>
            </div>
          ) : loadError ? (
            <div>
              <div className="alert-banner alert-error" role="alert">
                <AlertCircle size={18} />
                <span>{loadError}</span>
              </div>
              <Link to="/applications" className="btn btn-secondary">
                Return to Applications
              </Link>
            </div>
          ) : (
            <ApplicationForm
              initialValues={application}
              onSubmit={handleUpdate}
              submitting={submitting}
              submitLabel="Save Changes"
              serverError={serverError}
              cancelPath="/applications"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default EditApplication;
