import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage, getFieldErrors } from '../api/axiosClient';
import Icon from '../components/Icon';
import { Spinner } from '../components/Loader';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import AuthLayout from '../layouts/AuthLayout';

const DEMO_ACCOUNTS = [
  { role: 'ADMIN', email: 'admin@miniwiki.io', password: 'Admin@123', note: 'Full access' },
  { role: 'EDITOR', email: 'editor@miniwiki.io', password: 'Editor@123', note: 'Write & publish' },
  { role: 'VIEWER', email: 'viewer@miniwiki.io', password: 'Viewer@123', note: 'Read only' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Field({ icon, error, ...props }) {
  return (
    <div className="field">
      <div className={`input-icon ${error ? 'has-error' : ''}`}>
        <Icon name={icon} size={17} />
        <input className="input" {...props} />
      </div>
      {error && <div className="field-error">{error}</div>}
    </div>
  );
}

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
    setFormError('');
  };

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    setFormError('');
  };

  const validate = () => {
    const next = {};
    if (mode === 'register' && form.name.trim().length < 2) next.name = 'Please enter your full name';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address';
    if (mode === 'login' && !form.password) next.password = 'Password is required';
    if (mode === 'register') {
      if (form.password.length < 8) next.password = 'Use at least 8 characters';
      else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))
        next.password = 'Include at least one letter and one number';
      if (form.confirm !== form.password) next.confirm = 'Passwords do not match';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const user =
        mode === 'login'
          ? await login(form.email.trim(), form.password)
          : await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      toast.success(mode === 'login' ? `Welcome back, ${user.name.split(' ')[0]}!` : 'Account created. Welcome!');
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (account) => {
    setMode('login');
    setErrors({});
    setFormError('');
    setForm((f) => ({ ...f, email: account.email, password: account.password }));
  };

  return (
    <AuthLayout>
      <div className="auth-card">
        <h2>{mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}</h2>
        <p className="auth-sub">
          {mode === 'login'
            ? 'Access articles, runbooks and team knowledge.'
            : 'New accounts start with Viewer access. An admin can upgrade your role.'}
        </p>

        <div className="segmented auth-tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>
            Sign in
          </button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>
            Register
          </button>
        </div>

        {formError && (
          <div className="alert alert-danger">
            <Icon name="alert" size={16} /> {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="auth-form">
          {mode === 'register' && (
            <Field
              icon="user"
              placeholder="Full name"
              value={form.name}
              onChange={update('name')}
              error={errors.name}
              autoComplete="name"
            />
          )}
          <Field
            icon="mail"
            type="email"
            placeholder="Work email"
            value={form.email}
            onChange={update('email')}
            error={errors.email}
            autoComplete="email"
          />
          <Field
            icon="lock"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={update('password')}
            error={errors.password}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
          {mode === 'register' && (
            <Field
              icon="lock"
              type="password"
              placeholder="Confirm password"
              value={form.confirm}
              onChange={update('confirm')}
              error={errors.confirm}
              autoComplete="new-password"
            />
          )}
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
            {submitting && <Spinner size={16} />}
            {mode === 'login' ? 'Sign in' : 'Create account'}
            {!submitting && <Icon name="arrowRight" size={16} />}
          </button>
        </form>

        <div className="demo-accounts">
          <div className="demo-title">
            <Icon name="sparkles" size={14} /> Demo accounts — click to fill
          </div>
          <div className="demo-grid">
            {DEMO_ACCOUNTS.map((a) => (
              <button type="button" key={a.role} className="demo-account" onClick={() => fillDemo(a)}>
                <span className={`badge badge-soft badge-${a.role === 'ADMIN' ? 'danger' : a.role === 'EDITOR' ? 'primary' : 'info'}`}>
                  {a.role}
                </span>
                <span className="demo-note">{a.note}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
