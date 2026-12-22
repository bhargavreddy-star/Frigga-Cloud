import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Briefcase, CheckCircle2, AlertCircle, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.trim() || !formData.password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await login({
        email: formData.email.trim(),
        password: formData.password,
      });
      showToast('Welcome back! Signed in successfully.');
      navigate(from, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-brand-panel">
        <div>
          <div className="brand" style={{ color: '#ffffff' }}>
            <span className="brand-icon">
              <Briefcase size={18} />
            </span>
            <span>TrackFlow</span>
          </div>

          <div className="auth-brand-content">
            <h1>Keep every job application, interview, and offer in one place.</h1>
            <p>
              Replace scattered spreadsheets with a structured pipeline built for active
              job seekers.
            </p>

            <div className="auth-highlights">
              <div className="auth-highlight-item">
                <CheckCircle2 size={18} color="#818cf8" />
                <span>Track Applied, Assessment, Interview, and Selection stages</span>
              </div>
              <div className="auth-highlight-item">
                <CheckCircle2 size={18} color="#818cf8" />
                <span>Real-time dashboard analytics and status breakdown charts</span>
              </div>
              <div className="auth-highlight-item">
                <CheckCircle2 size={18} color="#818cf8" />
                <span>Fast search, filtering, and secure user-isolated storage</span>
              </div>
            </div>
          </div>
        </div>

        <p style={{ margin: 0, fontSize: '0.82rem', color: '#94a3b8' }}>
          MERN Stack Job Application Tracker
        </p>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <h2>Sign in to TrackFlow</h2>
          <p className="auth-card-sub">
            Enter your credentials to access your job pipeline.
          </p>

          {error && (
            <div className="alert-banner alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                className="form-control"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 22 }}>
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                className="form-control"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner spinner-sm" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <LogIn size={16} />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default Login;
