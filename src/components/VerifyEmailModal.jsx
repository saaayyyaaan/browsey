import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store';
import * as api from '../api';
import { Spark } from './Icons';

export default function VerifyEmailModal() {
  const { verifyModalOpen, verifyReason, closeVerifyModal, user, setUser, notify, pendingAction } = useStore();

  const [step, setStep] = useState('prompt'); // 'prompt' | 'enter_code'
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [devCodeNote, setDevCodeNote] = useState('');
  const [countdown, setCountdown] = useState(0);
  const inputRefs = useRef([]);
  const prevOpenRef = useRef(false);

  useEffect(() => {
    if (verifyModalOpen && !prevOpenRef.current) {
      setStep('prompt');
      setDigits(['', '', '', '', '', '']);
      setError('');
      setDevCodeNote('');
      setCountdown(0);
    }
    prevOpenRef.current = verifyModalOpen;
  }, [verifyModalOpen]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  // Close on Escape
  useEffect(() => {
    const h = e => { if (e.key === 'Escape') closeVerifyModal(); };
    if (verifyModalOpen) window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [verifyModalOpen]);

  if (!verifyModalOpen || !user) return null;

  async function handleSendCode() {
    setLoading(true);
    setError('');
    setDevCodeNote('');
    try {
      const res = await api.sendVerificationCode();
      setStep('enter_code');
      setCountdown(60);
      if (res.devCode) {
        setDevCodeNote(`${res.devCode}`);
      }
      notify(`Verification code sent to ${user.email}`);
      setTimeout(() => inputRefs.current[0]?.focus(), 150);
    } catch (err) {
      setError(err.message || 'Failed to send verification email. Try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleDigitChange(index, value) {
    if (!/^\d?$/.test(value)) return;
    const newDigits = [...digits];
    newDigits[index] = value;
    setDigits(newDigits);

    // Auto-advance to next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits entered
    if (value && index === 5) {
      const code = newDigits.join('');
      if (code.length === 6) {
        submitCode(code);
      }
    }
  }

  function handleKeyDown(index, e) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const newDigits = [...digits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = pasted[i] || '';
    }
    setDigits(newDigits);
    if (pasted.length === 6) {
      submitCode(pasted);
    } else {
      inputRefs.current[pasted.length]?.focus();
    }
  }

  async function submitCode(code) {
    if (!code || code.length < 6) {
      setError('Please enter the full 6-digit code');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await api.verifyCode(code);
      setUser(res.user);
      notify('Email verified successfully!');
      closeVerifyModal();

      if (pendingAction && typeof pendingAction === 'function') {
        const fn = pendingAction();
        if (fn && typeof fn === 'function') fn();
      }
    } catch (err) {
      setError(err.message || 'Invalid or expired verification code');
      setDigits(['', '', '', '', '', '']);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    submitCode(digits.join(''));
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-content verify-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={closeVerifyModal} aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
        </button>

        <div className="verify-header">
          <div className="verify-icon-circle">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M3 8l9 6 9-6M4 6h16a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </div>
          <h2>Verify Your Email</h2>
          <p className="verify-subtitle">
            To <strong>{verifyReason || 'continue'}</strong>, please verify <strong>{user.email}</strong>
          </p>
        </div>

        {error && (
          <div className="auth-error">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/><path d="M8 5v3.5M8 10.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            <span>{error}</span>
          </div>
        )}

        {step === 'prompt' ? (
          <div className="verify-prompt">
            <div className="verify-info-card">
              <div className="verify-info-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L3 7v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V7l-9-5z" stroke="currentColor" strokeWidth="1.5"/><path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <div>
                <strong>Secure Verification</strong>
                <p>We'll send a 6-digit code to your email from <code>verify@auth.browsey.space</code></p>
              </div>
            </div>

            <button
              className="auth-submit"
              onClick={handleSendCode}
              disabled={loading}
            >
              {loading ? <span className="auth-spinner"/> : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>
              )}
              {loading ? 'Sending...' : 'Send Verification Code'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="verify-form">
            {devCodeNote && (
              <div className="dev-code-banner">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="1" y="3" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.2"/><path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                <span>DEV CODE: <strong>{devCodeNote}</strong></span>
              </div>
            )}

            <div className="otp-container">
              <label className="otp-label">Enter the 6-digit code</label>
              <div className="otp-inputs" onPaste={handlePaste}>
                {digits.map((d, i) => (
                  <input
                    key={i}
                    ref={el => inputRefs.current[i] = el}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={d}
                    onChange={e => handleDigitChange(i, e.target.value)}
                    onKeyDown={e => handleKeyDown(i, e)}
                    className={'otp-digit' + (d ? ' filled' : '')}
                    autoFocus={i === 0}
                  />
                ))}
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={loading || digits.join('').length < 6}>
              {loading ? <span className="auth-spinner"/> : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/></svg>
              )}
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </button>

            <div className="verify-resend">
              {countdown > 0 ? (
                <span className="resend-timer">Resend available in {countdown}s</span>
              ) : (
                <button type="button" className="resend-btn" onClick={handleSendCode} disabled={loading}>
                  Didn't receive it? <strong>Resend Code</strong>
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
