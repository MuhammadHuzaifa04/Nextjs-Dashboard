'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSessionUser, loginUser } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const active = getSessionUser();
    if (active) {
      router.replace('/employees');
    }
  }, [router]);

  const onSignIn = async () => {
    if (submitting) return;
    setError('');

    const safeEmail = email.trim().toLowerCase();
    if (!safeEmail || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    const err = await loginUser(safeEmail, password, remember);
    if (err) {
      setError(err);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    router.push('/employees');
  };

  return (
    <div className="app">
      <div id="login" className="page active" style={{ display: 'block' }}>
        <div className="auth-wrap">
          <div className="auth-card">
            <div className="auth-logo">
              <div className="logo-icon">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect x="1" y="3" width="12" height="2" rx="1" fill="white" />
                  <rect
                    x="1"
                    y="6.5"
                    width="8"
                    height="2"
                    rx="1"
                    fill="white"
                  />
                  <rect
                    x="1"
                    y="10"
                    width="10"
                    height="2"
                    rx="1"
                    fill="white"
                  />
                </svg>
              </div>
              <span
                style={{
                  fontSize: 15,
                  fontWeight: 500,
                  color: 'var(--color-text-primary)',
                }}
              >
                AdminPanel
              </span>
            </div>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div
                style={{
                  fontSize: 17,
                  fontWeight: 500,
                  color: 'var(--color-text-primary)',
                  marginBottom: 4,
                }}
              >
                Welcome back
              </div>
              <div
                style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}
              >
                Sign in to your admin account
              </div>
            </div>
            {error ? (
              <div
                style={{
                  marginBottom: 12,
                  color: '#E24B4A',
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                {error}
              </div>
            ) : null}
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                className="form-input"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@company.com"
              />
            </div>
            <div className="form-group">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 5,
                }}
              >
                <label className="form-label" style={{ marginBottom: 0 }}>
                  Password
                </label>
                <span
                  style={{ fontSize: 11, color: '#534AB7', cursor: 'pointer' }}
                  onClick={() => alert('Please use password reset flow')}
                >
                  Forgot password?
                </span>
              </div>
              <input
                className="form-input"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 16,
              }}
            >
              <input
                type="checkbox"
                id="remember"
                checked={remember}
                onChange={e => setRemember(e.target.checked)}
                style={{ width: 14, height: 14, accentColor: '#534AB7' }}
              />
              <label
                htmlFor="remember"
                style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}
              >
                Remember me for 30 days
              </label>
            </div>
            <button
              className="btn-primary"
              style={{ width: '100%', padding: 9, fontSize: 13 }}
              onClick={onSignIn}
              disabled={submitting}
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
            <div className="divider" />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: 0.5,
                  background: 'var(--color-border-tertiary)',
                }}
              />
              <span
                style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}
              >
                or continue with
              </span>
              <div
                style={{
                  flex: 1,
                  height: 0.5,
                  background: 'var(--color-border-tertiary)',
                }}
              />
            </div>
            <button
              className="btn-ghost"
              style={{ width: '100%', padding: 8, fontSize: 12 }}
            >
              Google SSO
            </button>
            <div
              style={{
                textAlign: 'center',
                marginTop: 16,
                fontSize: 12,
                color: 'var(--color-text-secondary)',
              }}
            >
              No account?{' '}
              <span
                style={{ color: '#534AB7', cursor: 'pointer' }}
                onClick={() => router.push('/register')}
              >
                Create account
              </span>
            </div>
            <div
              style={{
                marginTop: 20,
                padding: 10,
                background: 'var(--color-background-secondary)',
                borderRadius: 'var(--border-radius-md)',
                fontSize: 11,
                color: 'var(--color-text-secondary)',
              }}
            >
              <div
                style={{
                  fontWeight: 500,
                  color: 'var(--color-text-primary)',
                  marginBottom: 2,
                }}
              >
                Role-based access
              </div>
              <div>Admin - full CRUD access</div>
              <div>Viewer - read-only access</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
