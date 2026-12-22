import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { applicationsAPI, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ApplicationForm from '../components/ApplicationForm';

const AddApplication = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleCreate = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      await applicationsAPI.create(payload);
      showToast(`Added ${payload.jobRole} at ${payload.companyName}.`);
      navigate('/applications');
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to add job application.');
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
            <h2 className="card-title">New Job Application</h2>
            <p className="card-subtitle">
              Fill in the role details below to track this opportunity.
            </p>
          </div>
        </div>
        <div className="card-body">
          <ApplicationForm
            onSubmit={handleCreate}
            submitting={submitting}
            submitLabel="Create Application"
            serverError={serverError}
            cancelPath="/applications"
          />
        </div>
      </div>
    </div>
  );
};

export default AddApplication;
