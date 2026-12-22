import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2, ExternalLink, MapPin, Calendar } from 'lucide-react';
import StatusBadge from './StatusBadge';

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const ApplicationTable = ({ applications, onView, onDelete }) => {
  return (
    <>
      {/* Desktop / Tablet Table */}
      <div className="table-wrap desktop-table-wrap">
        <table className="app-table">
          <thead>
            <tr>
              <th>Company & Role</th>
              <th>Type</th>
              <th>Location</th>
              <th>Applied Date</th>
              <th>Salary</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app._id}>
                <td>
                  <div className="company-cell">{app.companyName}</div>
                  <div className="role-sub">{app.jobRole}</div>
                </td>
                <td>
                  <span className="type-pill">{app.jobType}</span>
                </td>
                <td>{app.location || '—'}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{formatDate(app.applicationDate)}</td>
                <td>{app.salary || '—'}</td>
                <td>
                  <StatusBadge status={app.status} />
                </td>
                <td>
                  <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                    {app.jobPostingUrl && (
                      <a
                        href={app.jobPostingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="icon-btn"
                        title="Open job posting"
                        aria-label={`Open job posting for ${app.companyName}`}
                      >
                        <ExternalLink size={15} />
                      </a>
                    )}
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onView(app)}
                      title="View details"
                      aria-label={`View details for ${app.companyName}`}
                    >
                      <Eye size={15} />
                    </button>
                    <Link
                      to={`/applications/${app._id}/edit`}
                      className="icon-btn"
                      title="Edit application"
                      aria-label={`Edit ${app.companyName}`}
                    >
                      <Pencil size={15} />
                    </Link>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => onDelete(app)}
                      title="Delete application"
                      aria-label={`Delete ${app.companyName}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="mobile-app-cards">
        {applications.map((app) => (
          <div key={app._id} className="mobile-app-card">
            <div className="mobile-app-card-top">
              <div>
                <div className="company-cell">{app.companyName}</div>
                <div className="role-sub">{app.jobRole}</div>
              </div>
              <StatusBadge status={app.status} />
            </div>

            <div className="mobile-app-card-meta">
              <span className="type-pill">{app.jobType}</span>
              {app.location && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={13} />
                  {app.location}
                </span>
              )}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Calendar size={13} />
                {formatDate(app.applicationDate)}
              </span>
            </div>

            <div className="mobile-app-card-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onView(app)}
              >
                <Eye size={14} />
                <span>View</span>
              </button>
              <Link to={`/applications/${app._id}/edit`} className="btn btn-secondary btn-sm">
                <Pencil size={14} />
                <span>Edit</span>
              </Link>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onDelete(app)}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default ApplicationTable;
