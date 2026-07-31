'use client';

import React, { useState, useEffect } from 'react';
import { Link } from '../compat/router';
import { useStore } from '../store';

import * as api from '../api';
import { Logo, Spark } from './Icons';
import { startAuthentication } from '@simplewebauthn/browser';

export default function AuthModal() {
  const { authModalOpen, authModalTab, closeAuthModal, setUser, notify } = useStore();
  const [tab, setTab] = useState(authModalTab || 'login');

  // Form inputs
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [usernameStatus, setUsernameStatus] = useState({ checking: false, available: null, reason: '' });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // TOTP & Passkey State
  const [totpData, setTotpData] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  const [passkeyLoading, setPasskeyLoading] = useState(false);

  // Forgot Password State
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);
  const [sendingForgotLink, setSendingForgotLink] = useState(false);

  useEffect(() => {
    if (authModalOpen) {
      setTab(authModalTab || 'login');
      setError('');
      setShowPassword(false);
      setTotpData(null);
      setTotpCode('');
    }
  }, [authModalOpen, authModalTab]);

  // Live username availability check on Signup tab
  useEffect(() => {
    if (tab !== 'signup' || !username) {
      setUsernameStatus({ checking: false, available: null, reason: '' });
      return;
    }
    const clean = username.toLowerCase().trim();
    if (!/^[a-z0-9]+$/.test(clean)) {
      setUsernameStatus({ checking: false, available: false, reason: 'Letters and numbers only' });
      return;
    }
    if (clean.length < 3) {
      setUsernameStatus({ checking: false, available: false, reason: 'Min 3 characters' });
      return;
    }

    setUsernameStatus({ checking: true, available: null, reason: 'Checking...' });
    const timer = setTimeout(async () => {
      try {
        const res = await api.checkUsernameAvailability(clean);
        setUsernameStatus({ checking: false, available: res.available, reason: res.reason });
      } catch (err) {
        setUsernameStatus({ checking: false, available: null, reason: '' });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [username, tab]);

  // Close on Escape
  useEffect(() => {
    const h = e => { if (e.key === 'Escape') closeAuthModal(); };
    if (authModalOpen) window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [authModalOpen]);

  if (!authModalOpen) return null;

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login({ emailOrUsername, password });
      if (res.requiresTOTP) {
        setTotpData({ tempToken: res.tempToken });
        setTotpCode('');
        return;
      }
      setUser(res.user);
      notify(`Welcome back, ${res.user.displayName}!`);
      closeAuthModal();
      resetForm();
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyTOTP(e) {
    e.preventDefault();
    if (!totpCode.trim()) return;
    setError('');
    setLoading(true);
    try {
      const res = await api.verifyTOTPLogin({
        tempToken: totpData.tempToken,
        code: totpCode.trim(),
      });
      setUser(res.user);
      notify(`Welcome back, ${res.user.displayName}!`);
      closeAuthModal();
      resetForm();
    } catch (err) {
      setError(err.message || 'TOTP verification failed');
    } finally {
      setLoading(false);
    }
  }

  async function handlePasskeyLogin() {
    setError('');
    setPasskeyLoading(true);
    try {
      const options = await api.loginPasskeyOptions(emailOrUsername);
      const authResp = await startAuthentication(options);
      const res = await api.loginPasskeyVerify(authResp, options.challengeId);
      setUser(res.user);
      notify(`Welcome back, ${res.user.displayName}!`);
      closeAuthModal();
      resetForm();
    } catch (err) {
      if (err.name !== 'NotAllowedError') {
        setError(err.message || 'Passkey sign-in failed');
      }
    } finally {
      setPasskeyLoading(false);
    }
  }

  async function handleSignup(e) {
    e.preventDefault();
    setError('');

    const cleanUsername = username.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
    if (cleanUsername.length < 3) {
      setError('Username must be at least 3 characters long and contain only letters and numbers.');
      return;
    }
    if (usernameStatus.available === false) {
      setError(usernameStatus.reason || 'Username is not available');
      return;
    }

    setLoading(true);
    try {
      const res = await api.signup({ username: cleanUsername, displayName, email, password });
      setUser(res.user);
      notify(`Account created! Welcome to Browsey, ${res.user.displayName}`);
      closeAuthModal();
      resetForm();
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setEmailOrUsername(''); setPassword(''); setDisplayName(''); setUsername(''); setEmail('');
    setUsernameStatus({ checking: false, available: null, reason: '' });
    setTotpData(null); setTotpCode('');
    setForgotEmail(''); setForgotSubmitted(false);
  }

  async function handleForgotPassword(e) {
    e.preventDefault();
    if (!forgotEmail || !forgotEmail.includes('@')) return;
    setError('');
    setSendingForgotLink(true);
    try {
      await api.forgotPassword(forgotEmail);
      setForgotSubmitted(true);
    } catch (err) {
      setError(err.message || 'Failed to send password reset email.');
    } finally {
      setSendingForgotLink(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={closeAuthModal}>
      <div className="modal-content auth-modal" style={{ maxWidth: 480, width: '100%' }} onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={closeAuthModal} aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
        </button>

        {totpData ? (
          /* TOTP Verification Form */
          <form onSubmit={handleVerifyTOTP} className="auth-form">
            <div className="auth-header" style={{ marginBottom: 16 }}>
              <div className="auth-brand-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
              </div>
              <h2 style={{ fontSize: 20 }}>Authenticator App</h2>
              <p className="auth-subtitle">
                Enter the 6-digit code from your Authenticator App
              </p>
            </div>

            {error && (
              <div className="auth-error">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/><path d="M8 5v3.5M8 10.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label>6-Digit Code</label>
              <div className="input-wrap">
                <input
                  type="text"
                  placeholder="123456"
                  value={totpCode}
                  onChange={e => setTotpCode(e.target.value)}
                  style={{ paddingLeft: 14, textAlign: 'center', letterSpacing: 6, fontSize: 20, fontWeight: 700 }}
                  required
                  autoFocus
                />
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? <span className="auth-spinner"/> : null}
              {loading ? 'Verifying...' : 'Verify & Sign In'}
            </button>
          </form>
        ) : (
          /* Standard Sign In & Sign Up Views */
          <>
            <div className="auth-header">
              <div className="auth-brand-icon">
                <Logo size={24}/>
              </div>
              <h2 className="auth-title-editorial">
                {tab === 'login' ? <>Welcome <em>back.</em></> : (tab === 'forgot' ? <>Reset <em>password.</em></> : <>Join <em>Browsey.</em></>)}
              </h2>
              <p className="auth-subtitle">
                {tab === 'login'
                  ? 'Sign in to bookmark, review, and curate websites.'
                  : (tab === 'forgot'
                    ? "Enter your account email and we'll send a magic reset link."
                    : 'Create your account to discover and share top websites.')}
              </p>
            </div>

            {tab !== 'forgot' && (
              <div className="auth-tabs">
                <button className={tab === 'login' ? 'active' : ''} onClick={() => { setTab('login'); setError(''); }}>Sign In</button>
                <button className={tab === 'signup' ? 'active' : ''} onClick={() => { setTab('signup'); setError(''); }}>Sign Up</button>
              </div>
            )}

            {error && (
              <div className="auth-error">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/><path d="M8 5v3.5M8 10.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                <span>{error}</span>
              </div>
            )}

            {tab === 'forgot' ? (
              <form onSubmit={handleForgotPassword} className="auth-form">
                {forgotSubmitted ? (
                  <div style={{ padding: '16px 0', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#10B981', color: '#fff', display: 'grid', placeItems: 'center' }}>
                      <Spark size={20} />
                    </div>
                    <h3 style={{ fontFamily: 'var(--serif)', fontSize: 22, margin: '0 0 4px', color: 'var(--ink)', fontWeight: 400 }}>Check your inbox</h3>
                    <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
                      We emailed a magic password reset link to <b>{forgotEmail}</b> from <code>verify@auth.browsey.space</code>.
                    </p>
                    <button type="button" className="auth-submit" style={{ marginTop: 12 }} onClick={() => { setTab('login'); setForgotSubmitted(false); }}>
                      Back to Sign In
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="form-group">
                      <label>Email Address</label>
                      <div className="input-wrap">
                        <svg className="input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2.5 4.5l5.5 4 5.5-4M2 4a1 1 0 011-1h10a1 1 0 011 1v8a1 1 0 01-1 1H3a1 1 0 01-1-1V4z" stroke="currentColor" strokeWidth="1.2"/></svg>
                        <input
                          type="email"
                          placeholder="name@domain.com"
                          value={forgotEmail}
                          onChange={e => setForgotEmail(e.target.value)}
                          required
                          autoFocus
                        />
                      </div>
                    </div>

                    <button type="submit" className="auth-submit" disabled={sendingForgotLink}>
                      {sendingForgotLink ? 'Sending Reset Link...' : 'Send Reset Link →'}
                    </button>

                    <div style={{ textAlign: 'center', marginTop: 12 }}>
                      <button type="button" onClick={() => { setTab('login'); setError(''); }} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 12.5, cursor: 'pointer', textDecoration: 'underline' }}>
                        Back to Sign In
                      </button>
                    </div>
                  </>
                )}
              </form>
            ) : tab === 'login' ? (
              <form onSubmit={handleLogin} className="auth-form">
                <div className="form-group">
                  <label>Email or Username</label>
                  <div className="input-wrap">
                    <svg className="input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2.5 4.5l5.5 4 5.5-4M2 4a1 1 0 011-1h10a1 1 0 011 1v8a1 1 0 01-1 1H3a1 1 0 01-1-1V4z" stroke="currentColor" strokeWidth="1.2"/></svg>
                    <input
                      type="text"
                      placeholder="name@domain.com or username"
                      value={emailOrUsername}
                      onChange={e => setEmailOrUsername(e.target.value)}
                      required
                      autoFocus
                    />
                  </div>
                </div>

                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <label style={{ margin: 0 }}>Password</label>
                    <button
                      type="button"
                      onClick={() => { setTab('forgot'); setError(''); }}
                      style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 12, cursor: 'pointer', padding: 0, textDecoration: 'underline' }}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="input-wrap">
                    <svg className="input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="currentColor" strokeWidth="1.2"/></svg>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                    />
                    <button type="button" className="toggle-pw" onClick={() => setShowPassword(!showPassword)} tabIndex={-1} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                      {showPassword ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      )}
                    </button>
                  </div>
                </div>

                <button type="submit" className="auth-submit" disabled={loading}>
                  {loading ? <span className="auth-spinner"/> : null}
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>

                {window.PublicKeyCredential && (
                  <div style={{ marginTop: 12 }}>
                    <button
                      type="button"
                      className="outline-button"
                      style={{ width: '100%', height: 42, justifyContent: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}
                      onClick={handlePasskeyLogin}
                      disabled={passkeyLoading}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-2 2l-2 2m2-2l2 2m-4-4l2 2"/><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                      {passkeyLoading ? 'Verifying Passkey...' : 'Sign in with Passkey / Touch ID'}
                    </button>
                  </div>
                )}
              </form>
            ) : (
              <form onSubmit={handleSignup} className="auth-form">
                <div className="auth-form-row">
                  <div className="form-group">
                    <label>Username</label>
                    <div className="input-wrap">
                      <span className="input-prefix">@</span>
                      <input
                        type="text"
                        placeholder="alex123"
                        value={username}
                        onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                        required
                        autoFocus
                      />
                    </div>
                    {usernameStatus.reason && (
                      <div style={{
                        fontSize: 11,
                        fontWeight: 600,
                        marginTop: 4,
                        color: usernameStatus.available ? '#10b981' : (usernameStatus.checking ? 'var(--muted)' : '#ef4444')
                      }}>
                        {usernameStatus.checking ? 'Checking...' : (usernameStatus.available ? `✓ Available` : `✕ ${usernameStatus.reason}`)}
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Display Name</label>
                    <div className="input-wrap">
                      <svg className="input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.2"/><path d="M2.5 14c0-3 2.5-5 5.5-5s5.5 2 5.5 5" stroke="currentColor" strokeWidth="1.2"/></svg>
                      <input
                        type="text"
                        placeholder="Alex Smith"
                        value={displayName}
                        onChange={e => setDisplayName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <div className="input-wrap">
                    <svg className="input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2.5 4.5l5.5 4 5.5-4M2 4a1 1 0 011-1h10a1 1 0 011 1v8a1 1 0 01-1 1H3a1 1 0 01-1-1V4z" stroke="currentColor" strokeWidth="1.2"/></svg>
                    <input
                      type="email"
                      placeholder="alex@domain.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <div className="input-wrap">
                    <svg className="input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="currentColor" strokeWidth="1.2"/></svg>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="At least 6 characters"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                    <button type="button" className="toggle-pw" onClick={() => setShowPassword(!showPassword)} tabIndex={-1} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                      {showPassword ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      )}
                    </button>
                  </div>
                </div>
                <button type="submit" className="auth-submit" disabled={loading}>
                  {loading ? <span className="auth-spinner"/> : null}
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>
                <div style={{ marginTop: 14, textAlign: 'center', fontSize: 11.5, color: 'var(--muted)', lineHeight: 1.5 }}>
                  By creating an account, you agree to our{' '}
                  <Link to="/terms" onClick={closeAuthModal} style={{ color: 'var(--ink)', textDecoration: 'underline', fontWeight: 500 }}>
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" onClick={closeAuthModal} style={{ color: 'var(--ink)', textDecoration: 'underline', fontWeight: 500 }}>
                    Privacy Policy
                  </Link>.
                </div>
              </form>
            )}

            <div className="auth-footer">
              <span>{tab === 'login' ? "Don't have an account?" : 'Already have an account?'}</span>
              <button onClick={() => { setTab(tab === 'login' ? 'signup' : 'login'); setError(''); }}>
                {tab === 'login' ? 'Create one' : 'Sign in'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
