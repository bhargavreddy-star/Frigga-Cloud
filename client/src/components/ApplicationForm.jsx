import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Save } from 'lucide-react';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/dateUtils';

const STATUS_OPTIONS = APPLICATION_STATUSES;

const toInputDate = (value) => {
  if (!value) {
    return new Date().toISOString().split('T')[0];
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().split('T')[0];
  }
  return parsed.toISOString().split('T')[0];
};

const ApplicationForm = ({
  initialValues = null,
  onSubmit,
  submitting = false,
  submitLabel = 'Save Application',
  serverError = '',
  cancelPath = '/applications',
}) => {
  const [formData, setFormData] = useState({
    companyName: '',
    jobRole: '',
    jobType: 'Full-time',
    status: 'Applied',
    applicationDate: toInputDate(),
    location: '',
    salary: '',
    jobPostingUrl: '',
    jobDescription: '',
    notes: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (initialValues) {
      setFormData({
        companyName: initialValues.companyName || '',
        jobRole: initialValues.jobRole || '',
        jobType: initialValues.jobType || 'Full-time',
        status: initialValues.status || 'Applied',
        applicationDate: toInputDate(initialValues.applicationDate),
        location: initialValues.location || '',
        salary: initialValues.salary || '',
        jobPostingUrl: initialValues.jobPostingUrl || '',
        jobDescription: initialValues.jobDescription || '',
        notes: initialValues.notes || '',
      });
    }
  }, [initialValues]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.companyName.trim()) {
      errors.companyName = 'Company name is required.';
    }
    if (!formData.jobRole.trim()) {
      errors.jobRole = 'Job role is required.';
    }
    if (!formData.applicationDate) {
      errors.applicationDate = 'Application date is required.';
    }
    if (formData.jobPostingUrl.trim()) {
      try {
        const parsed = new URL(formData.jobPostingUrl.trim());
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          errors.jobPostingUrl = 'URL must begin with http:// or https://.';
        }
      } catch {
        errors.jobPostingUrl = 'Please enter a valid URL (e.g., https://company.com/jobs/123).';
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      ...formData,
      companyName: formData.companyName.trim(),
      jobRole: formData.jobRole.trim(),
      location: formData.location.trim(),
      salary: formData.salary.trim(),
      jobPostingUrl: formData.jobPostingUrl.trim(),
      jobDescription: formData.jobDescription.trim(),
      notes: formData.notes.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert-banner alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{serverError}</span>
        </div>
      )}

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="companyName" className="form-label">
            Company Name <span className="required-star">*</span>
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            className="form-control"
            maxLength={120}
            placeholder="e.g., Frigga Cloud Labs"
            value={formData.companyName}
            onChange={handleChange}
          />
          {fieldErrors.companyName && (
            <span className="form-error">{fieldErrors.companyName}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="jobRole" className="form-label">
            Job Role <span className="required-star">*</span>
          </label>
          <input
            id="jobRole"
            name="jobRole"
            type="text"
            className="form-control"
            maxLength={120}
            placeholder="e.g., Full Stack MERN Developer"
            value={formData.jobRole}
            onChange={handleChange}
          />
          {fieldErrors.jobRole && (
            <span className="form-error">{fieldErrors.jobRole}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="jobType" className="form-label">
            Job Type <span className="required-star">*</span>
          </label>
          <select
            id="jobType"
            name="jobType"
            className="form-control"
            value={formData.jobType}
            onChange={handleChange}
          >
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="status" className="form-label">
            Application Status <span className="required-star">*</span>
          </label>
          <select
            id="status"
            name="status"
            className="form-control"
            value={formData.status}
            onChange={handleChange}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="applicationDate" className="form-label">
            Application Date <span className="required-star">*</span>
          </label>
          <input
            id="applicationDate"
            name="applicationDate"
            type="date"
            className="form-control"
            value={formData.applicationDate}
            onChange={handleChange}
          />
          {fieldErrors.applicationDate && (
            <span className="form-error">{fieldErrors.applicationDate}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="location" className="form-label">
            Location
          </label>
          <input
            id="location"
            name="location"
            type="text"
            className="form-control"
            maxLength={120}
            placeholder="e.g., Bengaluru, India / Remote"
            value={formData.location}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="salary" className="form-label">
            Salary / Package
          </label>
          <input
            id="salary"
            name="salary"
            type="text"
            className="form-control"
            maxLength={80}
            placeholder="e.g., 12 LPA or $95,000/yr"
            value={formData.salary}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="jobPostingUrl" className="form-label">
            Job Posting URL
          </label>
          <input
            id="jobPostingUrl"
            name="jobPostingUrl"
            type="url"
            className="form-control"
            maxLength={500}
            placeholder="https://careers.company.com/role"
            value={formData.jobPostingUrl}
            onChange={handleChange}
          />
          {fieldErrors.jobPostingUrl && (
            <span className="form-error">{fieldErrors.jobPostingUrl}</span>
          )}
        </div>

        <div className="form-group full-width">
          <label htmlFor="jobDescription" className="form-label">
            Job Description
          </label>
          <textarea
            id="jobDescription"
            name="jobDescription"
            className="form-control"
            rows={4}
            maxLength={5000}
            placeholder="Key responsibilities, required tech stack, or assessment guidelines..."
            value={formData.jobDescription}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label htmlFor="notes" className="form-label">
            Personal Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            className="form-control"
            rows={3}
            maxLength={3000}
            placeholder="Recruiter contact, interview prep topics, follow-up dates..."
            value={formData.notes}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-actions">
        <Link to={cancelPath} className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? (
            <>
              <span className="spinner spinner-sm" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save size={16} />
              <span>{submitLabel}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default ApplicationForm;
