'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ensureSeedUser, registerUser } from '@/lib/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Admin');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void ensureSeedUser();
  }, []);

  const validate = () => {
    const safeFirstName = firstName.trim();
    const safeLastName = lastName.trim();
    const safeEmail = email.trim().toLowerCase();

    if (
      !safeFirstName ||
      !safeLastName ||
      !safeEmail ||
      !password ||
      !confirm
    ) {
      setError('All fields are required.');
      return false;
    }

    if (
      !/^[A-Za-z][A-Za-z' -]{1,39}$/.test(safeFirstName) ||
      !/^[A-Za-z][A-Za-z' -]{1,39}$/.test(safeLastName)
    ) {
      setError('Please enter valid first and last names.');
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(safeEmail)) {
      setError('Please enter a valid email address.');
      return false;
    }

    if (password.length < 8 || password.length > 64) {
      setError('Password must be between 8 and 64 characters.');
      return false;
    }

    if (
      !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password) ||
      !/\d/.test(password) ||
      !/[^A-Za-z0-9]/.test(password)
    ) {
      setError(
        'Password must include uppercase, lowercase, number, and special character.'
      );
      return false;
    }

    if (password !== confirm) {
      setError('Passwords do not match.');
      return false;
    }
    if (!agree) {
      setError('You must agree to terms and privacy policy.');
      return false;
    }
    return true;
  };

  const onCreate = async () => {
    if (submitting) return;
    setError('');
    if (!validate()) return;

    setSubmitting(true);
    const err = await registerUser({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      role:
        role === 'Admin' ? 'Admin' : role === 'Manager' ? 'Manager' : 'Viewer',
      password,
    });
    if (err) {
      setError(err);
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    router.push('/login');
  };

  return (
    <div className="app">
      <div className="page active" style={{ display: 'block' }}>
        <div className="auth-wrap">
          <div className="auth-card" style={{ maxWidth: 420 }}>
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
            <div style={{ textAlign: 'center', marginBottom: 22 }}>
              <div
                style={{
                  fontSize: 17,
                  fontWeight: 500,
                  color: 'var(--color-text-primary)',
                  marginBottom: 4,
                }}
              >
                Create account
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--color-text-secondary)',
                }}
              >
                Register a new admin user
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
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">First name</label>
                <input
                  className="form-input"
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  placeholder="Jane"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Last name</label>
                <input
                  className="form-input"
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  placeholder="Cooper"
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                className="form-input"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="jane@company.com"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select
                className="form-input"
                value={role}
                onChange={e => setRole(e.target.value)}
              >
                <option value="Admin">Admin</option>
                <option value="Viewer">Viewer</option>
                <option value="Manager">Manager</option>
              </select>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="form-input"
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm password</label>
                <input
                  className="form-input"
                  type="password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
            </div>
            <div
              style={{
                padding: 10,
                background: '#EEEDFE',
                borderRadius: 'var(--border-radius-md)',
                marginBottom: 14,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: '#3C3489',
                  fontWeight: 500,
                  marginBottom: 4,
                }}
              >
                Password requirements
              </div>
              <div style={{ fontSize: 11, color: '#534AB7' }}>
                8+ characters · 1 uppercase · 1 number · 1 special char
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                marginBottom: 16,
              }}
            >
              <input
                type="checkbox"
                checked={agree}
                onChange={e => setAgree(e.target.checked)}
                style={{
                  width: 14,
                  height: 14,
                  marginTop: 1,
                  accentColor: '#534AB7',
                }}
              />
              <span
                style={{
                  fontSize: 12,
                  color: 'var(--color-text-secondary)',
                }}
              >
                I agree to the{' '}
                <span style={{ color: '#534AB7', cursor: 'pointer' }}>
                  terms of service
                </span>{' '}
                and{' '}
                <span style={{ color: '#534AB7', cursor: 'pointer' }}>
                  privacy policy
                </span>
              </span>
            </div>
            <button
              className="btn-primary"
              style={{ width: '100%', padding: 9, fontSize: 13 }}
              onClick={onCreate}
              disabled={submitting}
            >
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
            <div
              style={{
                textAlign: 'center',
                marginTop: 14,
                fontSize: 12,
                color: 'var(--color-text-secondary)',
              }}
            >
              Already have an account?{' '}
              <span
                style={{ color: '#534AB7', cursor: 'pointer' }}
                onClick={() => router.push('/login')}
              >
                Sign in
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
