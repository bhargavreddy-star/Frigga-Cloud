import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Briefcase, FilterX, AlertCircle, Sparkles } from 'lucide-react';
import { applicationsAPI, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { SAMPLE_APPLICATIONS } from '../utils/sampleApplications';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/dateUtils';
import ApplicationTable from '../components/ApplicationTable';
import ApplicationDetailModal from '../components/ApplicationDetailModal';
import ConfirmModal from '../components/ConfirmModal';

const STATUS_FILTERS = ['All', ...APPLICATION_STATUSES];
const JOB_TYPE_FILTERS = ['All', ...JOB_TYPES];

const Applications = () => {
  const { showToast } = useToast();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');

  const [selectedApp, setSelectedApp] = useState(null);
  const [appToDelete, setAppToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Debounce search query to avoid excessive API requests while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sort: sortOrder };
      if (debouncedSearch) params.search = debouncedSearch;
      if (statusFilter !== 'All') params.status = statusFilter;
      if (jobTypeFilter !== 'All') params.jobType = jobTypeFilter;

      const { data } = await applicationsAPI.getAll(params);
      setApplications(data.applications || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load job applications.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, jobTypeFilter, sortOrder]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleConfirmDelete = async () => {
    if (!appToDelete) return;
    setDeleting(true);
    try {
      await applicationsAPI.remove(appToDelete._id);
      setApplications((prev) => prev.filter((item) => item._id !== appToDelete._id));
      showToast(
        `Deleted application for ${appToDelete.jobRole} at ${appToDelete.companyName}.`
      );
      setAppToDelete(null);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete application.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters =
    Boolean(debouncedSearch) || statusFilter !== 'All' || jobTypeFilter !== 'All';

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setJobTypeFilter('All');
    setSortOrder('newest');
  };

  const handleLoadSampleData = async () => {
    setSeeding(true);
    try {
      await Promise.all(
        SAMPLE_APPLICATIONS.map((item) => applicationsAPI.create(item))
      );
      showToast('Loaded 8 sample job applications.');
      await fetchApplications();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load sample data.'), 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleQuickStatusChange = async (appId, nextStatus) => {
    try {
      const { data } = await applicationsAPI.update(appId, { status: nextStatus });
      setSelectedApp(data.application);
      showToast(`Status updated to ${nextStatus}.`);
      await fetchApplications();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update status.'), 'error');
    }
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">All Applications ({applications.length})</h2>
            <p className="card-subtitle">
              Track progress, update statuses, and review role details
            </p>
          </div>
          <Link to="/applications/new" className="btn btn-primary btn-sm">
            <Plus size={15} />
            <span>New Application</span>
          </Link>
        </div>

        <div className="card-body">
          {/* Search & Filter Toolbar */}
          <div className="filters-bar">
            <div className="search-input-wrap">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search by company name or job role..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                aria-label="Search applications by company or role"
              />
            </div>

            <div className="filter-selects">
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by application status"
              >
                {STATUS_FILTERS.map((status) => (
                  <option key={status} value={status}>
                    {status === 'All' ? 'All Statuses' : status}
                  </option>
                ))}
              </select>

              <select
                className="filter-select"
                value={jobTypeFilter}
                onChange={(e) => setJobTypeFilter(e.target.value)}
                aria-label="Filter by job type"
              >
                {JOB_TYPE_FILTERS.map((type) => (
                  <option key={type} value={type}>
                    {type === 'All' ? 'All Job Types' : type}
                  </option>
                ))}
              </select>

              <select
                className="filter-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                aria-label="Sort applications"
              >
                <option value="newest">Date: Newest First</option>
                <option value="oldest">Date: Oldest First</option>
                <option value="company">Company: A–Z</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={clearFilters}
                >
                  <FilterX size={15} />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Content Area */}
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <span>Loading applications...</span>
            </div>
          ) : error ? (
            <div style={{ padding: '16px 0' }}>
              <div className="alert-banner alert-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={fetchApplications}
              >
                Try Again
              </button>
            </div>
          ) : applications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Briefcase size={26} />
              </div>
              {hasActiveFilters ? (
                <>
                  <h3>No matching applications found</h3>
                  <p>
                    No job applications match your current search or filter criteria. Try
                    adjusting or resetting your filters.
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={clearFilters}
                  >
                    <FilterX size={15} />
                    <span>Clear All Filters</span>
                  </button>
                </>
              ) : (
                <>
                  <h3>No job applications yet</h3>
                  <p>
                    Add your first job application to start organizing companies,
                    interviews, assessments, and notes.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                    <Link to="/applications/new" className="btn btn-primary">
                      <Plus size={16} />
                      <span>Add Application</span>
                    </Link>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleLoadSampleData}
                      disabled={seeding}
                    >
                      {seeding ? (
                        <>
                          <span className="spinner spinner-sm" />
                          <span>Loading Sample Data...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          <span>Load Sample Data</span>
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <ApplicationTable
              applications={applications}
              onView={(app) => setSelectedApp(app)}
              onDelete={(app) => setAppToDelete(app)}
            />
          )}
        </div>
      </div>

      <ApplicationDetailModal
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onStatusChange={handleQuickStatusChange}
      />

      <ConfirmModal
        isOpen={Boolean(appToDelete)}
        title="Delete Application"
        message={
          appToDelete
            ? `Are you sure you want to delete your ${appToDelete.jobRole} application at ${appToDelete.companyName}? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Application"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setAppToDelete(null)}
      />
    </div>
  );
};

export default Applications;
