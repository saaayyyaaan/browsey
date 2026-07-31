'use client';

import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from '../compat/router';
import { Logo, Arrow, Check } from '../components/Icons';

import { useStore } from '../store';
import * as api from '../api';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();
  const { setUser, notify } = useStore();

  const [verifying, setVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [tokenError, setTokenError] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setVerifying(false);
      setTokenValid(false);
      setTokenError('No reset token provided. Please request a new password reset link.');
      return;
    }

    async function checkToken() {
      try {
        const res = await api.verifyResetToken(token);
        if (res.valid) {
          setTokenValid(true);
          setUserEmail(res.email || '');
        } else {
          setTokenValid(false);
          setTokenError(res.error || 'Invalid or expired password reset link.');
        }
      } catch (err) {
        setTokenValid(false);
        setTokenError(err.message || 'Failed to verify reset link.');
      } finally {
        setVerifying(false);
      }
    }

    checkToken();
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (newPassword.length < 6) {
      setFormError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setFormError('Passwords do not match. Please re-type your new password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.resetPassword({ token, newPassword });
      setSuccess(true);
      if (res.user) {
        setUser(res.user);
      }
      notify(res.message || 'Password reset successfully!');
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      setFormError(err.message || 'Failed to reset password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 200px)', padding: '40px 16px' }}>
      <div style={{ maxWidth: 440, width: '100%', background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 24, padding: 36, boxShadow: 'var(--shadow-md), 0 24px 48px -12px rgba(0,0,0,0.18)' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--subtle)', border: '1px solid var(--border)', display: 'grid', placeItems: 'center', margin: '0 auto 16px', color: 'var(--ink)' }}>
            <Logo size={24} />
          </div>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: 34, margin: '0 0 6px', color: 'var(--ink)', fontWeight: 400, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
            Reset <em>password.</em>
          </h1>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0, lineHeight: 1.45 }}>
            {userEmail ? `Choose a new secure password for ${userEmail}` : 'Set a new password for your Browsey account'}
          </p>
        </div>

        {verifying ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--muted)', fontSize: 13.5 }}>
            Verifying your password reset link...
          </div>
        ) : !tokenValid ? (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <div style={{ color: '#ef4444', fontSize: 13.5, marginBottom: 16, padding: '12px 14px', borderRadius: 10, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
              {tokenError}
            </div>
            <Link to="/?login=true" className="auth-submit" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, width: '100%', justifyContent: 'center', height: 44, borderRadius: 12, textDecoration: 'none' }}>
              Back to Sign In <Arrow size={14} />
            </Link>
          </div>
        ) : success ? (
          <div style={{ textAlign: 'center', padding: '16px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div className="subscribe-tick-icon" style={{ width: 48, height: 48, borderRadius: '50%', background: '#10B981', color: '#fff', display: 'grid', placeItems: 'center' }}>
              <Check size={26} />
            </div>
            <h3 style={{ fontFamily: 'var(--serif)', fontSize: 24, margin: 0, color: 'var(--ink)', fontWeight: 400 }}>Password Updated</h3>
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>
              Your password has been changed. Redirecting to home...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {formError && (
              <div style={{ color: '#ef4444', fontSize: 13, padding: '10px 12px', borderRadius: 10, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                {formError}
              </div>
            )}

            <div className="form-group" style={{ margin: 0 }}>
              <label>New Password</label>
              <div className="input-wrap">
                <svg className="input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="currentColor" strokeWidth="1.2"/></svg>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  autoFocus
                />
                <button
                  type="button"
                  className="toggle-pw"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label>Confirm New Password</label>
              <div className="input-wrap">
                <svg className="input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="currentColor" strokeWidth="1.2"/></svg>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  className="toggle-pw"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="auth-submit"
              style={{ width: '100%', height: 44, borderRadius: 12, fontSize: 14, fontWeight: 600, cursor: 'pointer', marginTop: 8 }}
            >
              {submitting ? 'Updating Password...' : 'Reset Password & Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
