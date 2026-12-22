import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Send,
  ClipboardCheck,
  MessageSquare,
  Award,
  XCircle,
  ArrowRight,
  Plus,
  Eye,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { applicationsAPI, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { SAMPLE_APPLICATIONS } from '../utils/sampleApplications';
import { formatDate } from '../utils/dateUtils';
import StatusBadge from '../components/StatusBadge';
import ApplicationDetailModal from '../components/ApplicationDetailModal';

const STATUS_META = [
  { key: 'Applied', label: 'Applied', color: '#2563eb', bg: '#eff6ff', icon: Send },
  { key: 'Assessment', label: 'Assessment', color: '#7c3aed', bg: '#f5f3ff', icon: ClipboardCheck },
  { key: 'Interview', label: 'Interview', color: '#d97706', bg: '#fffbeb', icon: MessageSquare },
  { key: 'Selected', label: 'Selected', color: '#059669', bg: '#ecfdf5', icon: Award },
  { key: 'Rejected', label: 'Rejected', color: '#dc2626', bg: '#fef2f2', icon: XCircle },
];

const Dashboard = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await applicationsAPI.getStats();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleLoadSampleData = async () => {
    setSeeding(true);
    try {
      await Promise.all(
        SAMPLE_APPLICATIONS.map((item) => applicationsAPI.create(item))
      );
      showToast('Loaded 8 sample job applications.');
      await fetchStats();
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
      await fetchStats();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update status.'), 'error');
    }
  };

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <span>Loading your dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="card-body">
          <div className="alert-banner alert-error" style={{ marginBottom: 14 }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-secondary" onClick={fetchStats}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const total = stats?.total || 0;
  const statusCounts = stats?.statusCounts || {};
  const jobTypeCounts = stats?.jobTypeCounts || {};
  const recentApplications = stats?.recentApplications || [];
  const monthlyTrend = stats?.monthlyTrend || [];

  // Build SVG donut chart segments
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  const donutSegments = STATUS_META.map((item) => {
    const count = statusCounts[item.key] || 0;
    const fraction = total > 0 ? count / total : 0;
    const dashLength = fraction * circumference;
    const segment = {
      ...item,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      dashArray: `${dashLength} ${circumference - dashLength}`,
      dashOffset: -cumulativeOffset,
    };
    cumulativeOffset += dashLength;
    return segment;
  });

  const maxMonthlyCount = Math.max(...monthlyTrend.map((m) => m.count), 1);

  return (
    <div>
      {/* KPI Summary Cards */}
      <section className="kpi-grid" aria-label="Application Metrics">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total</span>
            <span className="kpi-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
              <Briefcase size={18} />
            </span>
          </div>
          <div className="kpi-value">{total}</div>
        </div>

        {STATUS_META.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.key} className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">{item.label}</span>
                <span className="kpi-icon" style={{ background: item.bg, color: item.color }}>
                  <Icon size={18} />
                </span>
              </div>
              <div className="kpi-value">{statusCounts[item.key] || 0}</div>
            </div>
          );
        })}
      </section>

      {/* Charts & Pipeline Breakdown */}
      <section className="dashboard-grid">
        {/* Pipeline Status Breakdown Bars */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Pipeline Breakdown</h2>
              <p className="card-subtitle">Application progress across hiring stages</p>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-bars">
              {donutSegments.map((item) => (
                <div key={item.key} className="chart-bar-row">
                  <div className="chart-bar-meta">
                    <span style={{ fontWeight: 600, color: '#0f172a' }}>{item.label}</span>
                    <span>
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="chart-bar-track">
                    <div
                      className="chart-bar-fill"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {monthlyTrend.length > 0 && (
              <div style={{ marginTop: 26, paddingTop: 18, borderTop: '1px solid #e2e8f0' }}>
                <div
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: '#334155',
                    marginBottom: 12,
                  }}
                >
                  Monthly Applications
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${monthlyTrend.length}, minmax(0, 1fr))`,
                    gap: 10,
                    alignItems: 'end',
                    height: 92,
                  }}
                >
                  {monthlyTrend.map((entry) => {
                    const barHeight = Math.max(
                      Math.round((entry.count / maxMonthlyCount) * 58),
                      10
                    );
                    return (
                      <div
                        key={entry.label}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#4f46e5' }}>
                          {entry.count}
                        </span>
                        <div
                          style={{
                            width: '100%',
                            maxWidth: 34,
                            height: barHeight,
                            borderRadius: 6,
                            background: 'linear-gradient(180deg, #6366f1 0%, #2563eb 100%)',
                          }}
                        />
                        <span
                          style={{
                            fontSize: '0.7rem',
                            color: '#64748b',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {entry.label.split(' ')[0]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Status Distribution Donut Chart + Job Type Breakdown */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Status Distribution</h2>
              <p className="card-subtitle">Proportional overview by current stage</p>
            </div>
          </div>
          <div className="card-body">
            <div className="donut-layout">
              <svg width="152" height="152" viewBox="0 0 152 152" aria-label="Application status chart">
                <circle
                  cx="76"
                  cy="76"
                  r={radius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="18"
                />
                {total > 0 &&
                  donutSegments.map(
                    (seg) =>
                      seg.count > 0 && (
                        <circle
                          key={seg.key}
                          cx="76"
                          cy="76"
                          r={radius}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth="18"
                          strokeDasharray={seg.dashArray}
                          strokeDashoffset={seg.dashOffset}
                          transform="rotate(-90 76 76)"
                        />
                      )
                  )}
                <text
                  x="76"
                  y="72"
                  textAnchor="middle"
                  fontSize="24"
                  fontWeight="800"
                  fill="#0f172a"
                >
                  {total}
                </text>
                <text
                  x="76"
                  y="92"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#64748b"
                >
                  Total Roles
                </text>
              </svg>

              <div className="donut-legend">
                {donutSegments.map((item) => (
                  <div key={item.key} className="legend-item">
                    <span className="legend-left">
                      <span className="legend-dot" style={{ backgroundColor: item.color }} />
                      <span>{item.label}</span>
                    </span>
                    <strong style={{ color: '#0f172a' }}>{item.count}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid #e2e8f0' }}>
              <div
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: '#334155',
                  marginBottom: 10,
                }}
              >
                By Job Type
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {['Full-time', 'Internship', 'Remote'].map((type) => (
                  <div
                    key={type}
                    style={{
                      flex: 1,
                      minWidth: 96,
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid #e2e8f0',
                      background: '#f8fafc',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.84rem',
                    }}
                  >
                    <span style={{ color: '#475569', fontWeight: 500 }}>{type}</span>
                    <strong style={{ color: '#0f172a' }}>{jobTypeCounts[type] || 0}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Applications */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Applications</h2>
            <p className="card-subtitle">Your 5 most recently submitted roles</p>
          </div>
          <Link to="/applications" className="btn btn-secondary btn-sm">
            <span>View All</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Briefcase size={26} />
            </div>
            <h3>No job applications tracked yet</h3>
            <p>
              Start logging your applications to track assessments, interviews, and offers
              with visual insights.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
              <Link to="/applications/new" className="btn btn-primary">
                <Plus size={16} />
                <span>Add First Application</span>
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
          </div>
        ) : (
          <div className="table-wrap">
            <table className="app-table">
              <thead>
                <tr>
                  <th>Company & Role</th>
                  <th>Job Type</th>
                  <th>Applied Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {recentApplications.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <div className="company-cell">{app.companyName}</div>
                      <div className="role-sub">{app.jobRole}</div>
                    </td>
                    <td>
                      <span className="type-pill">{app.jobType}</span>
                    </td>
                    <td>{formatDate(app.applicationDate)}</td>
                    <td>
                      <StatusBadge status={app.status} />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setSelectedApp(app)}
                      >
                        <Eye size={14} />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ApplicationDetailModal
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onStatusChange={handleQuickStatusChange}
      />
    </div>
  );
};

export default Dashboard;
