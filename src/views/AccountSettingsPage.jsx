'use client';

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from '../compat/router';
import { X, Spark, Check } from '../components/Icons';

import { useStore } from '../store';
import * as api from '../api';
import { startRegistration } from '@simplewebauthn/browser';

export default function AccountSettingsPage() {
  const { user, setUser, notify, openAuthModal, openVerifyModal, logout } = useStore();
  const navigate = useNavigate();

  // Passkeys state
  const [passkeys, setPasskeys] = useState([]);
  const [loadingPasskeys, setLoadingPasskeys] = useState(false);
  const [registeringPasskey, setRegisteringPasskey] = useState(false);
  const [deviceName, setDeviceName] = useState('');

  // TOTP state
  const [totpEnabled, setTotpEnabled] = useState(user?.totpEnabled || false);
  const [totpSetupData, setTotpSetupData] = useState(null); // { secret, qrCodeDataUrl }
  const [totpCodeInput, setTotpCodeInput] = useState('');
  const [settingUpTotp, setSettingUpTotp] = useState(false);
  const [verifyingTotp, setVerifyingTotp] = useState(false);
  const [disableTotpPassword, setDisableTotpPassword] = useState('');
  const [disableTotpModalOpen, setDisableTotpModalOpen] = useState(false);
  const [disablingTotp, setDisablingTotp] = useState(false);
  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  async function handleDeleteAccount(e) {
    e.preventDefault();
    if (!deletePassword) return;
    setError('');
    setDeletingAccount(true);
    try {
      await api.deleteAccount(deletePassword);
      logout();
      notify('Account permanently deleted.');
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to delete account. Please check your password.');
    } finally {
      setDeletingAccount(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!currentPassword || !newPassword) {
      setError('Please fill in both current and new password');
      return;
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long');
      return;
    }

    if (currentPassword === newPassword) {
      setError('New password cannot be the same as your current password');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    setChangingPassword(true);
    try {
      const res = await api.changePassword({ currentPassword, newPassword });
      setSuccessMsg(res.message || 'Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Failed to change password. Please check your current password.');
    } finally {
      setChangingPassword(false);
    }
  }

  useEffect(() => {
    if (user) {
      setTotpEnabled(!!user.totpEnabled);
      fetchUserPasskeys();
    } else {
      openAuthModal('login');
    }
  }, [user]);

  async function fetchUserPasskeys() {
    setLoadingPasskeys(true);
    try {
      const pks = await api.getPasskeys();
      setPasskeys(pks);
    } catch (err) {
      console.error('Failed to load passkeys:', err);
    } finally {
      setLoadingPasskeys(false);
    }
  }

  // ── Passkey Registration ────────────────────────────────────────────────────
  async function handleRegisterPasskey() {
    if (!user?.isVerified) {
      openVerifyModal('register a Passkey');
      return;
    }
    setError('');
    setSuccessMsg('');
    setRegisteringPasskey(true);
    try {
      const options = await api.registerPasskeyOptions();
      const regResp = await startRegistration(options);
      const defaultDeviceName = window.navigator.platform || 'Security Passkey';
      const res = await api.registerPasskeyVerify(regResp, deviceName || defaultDeviceName);
      setSuccessMsg('Passkey added successfully!');
      setDeviceName('');
      fetchUserPasskeys();
    } catch (err) {
      if (err.name !== 'NotAllowedError') {
        setError(err.message || 'Passkey registration failed');
      }
    } finally {
      setRegisteringPasskey(false);
    }
  }

  async function handleDeletePasskey(id) {
    setError('');
    setSuccessMsg('');
    try {
      await api.deletePasskey(id);
      setSuccessMsg('Passkey removed.');
      fetchUserPasskeys();
    } catch (err) {
      setError(err.message || 'Failed to remove passkey');
    }
  }

  // ── TOTP Setup & Disable ────────────────────────────────────────────────────
  async function handleStartTotpSetup() {
    if (!user?.isVerified) {
      openVerifyModal('set up Authenticator App 2FA');
      return;
    }
    setError('');
    setSuccessMsg('');
    setSettingUpTotp(true);
    try {
      const data = await api.setupTOTP();
      setTotpSetupData(data);
      setTotpCodeInput('');
    } catch (err) {
      setError(err.message || 'Failed to initialize TOTP setup');
    } finally {
      setSettingUpTotp(false);
    }
  }

  async function handleConfirmTotpSetup(e) {
    e.preventDefault();
    if (!totpCodeInput.trim()) return;
    setError('');
    setSuccessMsg('');
    setVerifyingTotp(true);
    try {
      const res = await api.verifyTOTP(totpCodeInput.trim());
      setTotpEnabled(true);
      setUser({ ...user, totpEnabled: true });
      setTotpSetupData(null);
      setTotpCodeInput('');
      setSuccessMsg('Authenticator App enabled successfully!');
    } catch (err) {
      setError(err.message || 'Invalid code. Please check your authenticator app and try again.');
    } finally {
      setVerifyingTotp(false);
    }
  }

  async function handleDisableTotp(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setDisablingTotp(true);
    try {
      await api.disableTOTP(disableTotpPassword);
      setTotpEnabled(false);
      setUser({ ...user, totpEnabled: false });
      setDisableTotpModalOpen(false);
      setDisableTotpPassword('');
      setSuccessMsg('Authenticator App disabled.');
    } catch (err) {
      setError(err.message || 'Failed to disable Authenticator App');
    } finally {
      setDisablingTotp(false);
    }
  }

  // ── Delete Account ──────────────────────────────────────────────────────────
  async function handleDeleteAccount(e) {
    e.preventDefault();
    if (!deletePassword) { setError('Password is required'); return; }
    setDeletingAccount(true);
    setError('');
    try {
      await api.deleteAccount(deletePassword);
      notify('Your account has been deleted.');
      logout();
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to delete account');
    } finally {
      setDeletingAccount(false);
    }
  }

  if (!user) {
    return (
      <div className="as-page settings-page-shell">
        <div className="empty-state">
          <h2>Sign in required</h2>
          <p>Please sign in to access your account settings.</p>
          <button className="dark-button" onClick={() => openAuthModal('login')}>
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ep-page">
      {/* Header */}
      <div className="ep-header">
        <Link to={`/profile/${user.username}`} className="ep-back-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          Back
        </Link>
        <h1 className="ep-header-title">Account <em>security.</em></h1>
        <p className="ep-header-subtitle">Manage passkeys, authenticator apps (TOTP), and account safety controls.</p>
        
        <div className="ep-tabs">
          <Link to="/settings/profile" className="ep-tab">Edit Profile</Link>
          <Link to="/settings/account" className="ep-tab active">Account Security</Link>
        </div>
      </div>

      {error && (
        <div className="ep-error">
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="ep-error" style={{ borderColor: 'rgba(16, 185, 129, 0.3)', color: '#10b981' }}>
          <span>{successMsg}</span>
        </div>
      )}

      {!user.isVerified && (
        <div className="ep-error" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Email Verification Required to enable Passkeys or 2FA protection.</span>
          <button className="ep-save-minimal" style={{ padding: '6px 14px', fontSize: '12px' }} onClick={() => openVerifyModal('enable 2FA & Passkeys')}>
            Verify Email
          </button>
        </div>
      )}

      {/* Main Form Container */}
      <div className="as-container-minimal" style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
        
        {/* Section 1: Passkeys */}
        <div className="ep-form-minimal">
          <div className="ep-group-minimal">
            <div className="ep-label-row">
              <label className="ep-label-minimal">Passkeys</label>
              <span className={`ep-status-minimal ${passkeys.length > 0 ? 'is-ok' : 'is-checking'}`}>
                {passkeys.length > 0 ? `${passkeys.length} Registered` : 'None'}
              </span>
            </div>
            <p className="as-desc-minimal">Sign in instantly using biometrics, security keys, or device PINs (Touch ID, Face ID, Windows Hello) without needing a password.</p>

            {passkeys.length > 0 && (
              <div className="as-passkey-list-minimal">
                {passkeys.map(pk => (
                  <div key={pk.id} className="as-passkey-item-minimal">
                    <div>
                      <div className="as-passkey-name-minimal">{pk.name || 'Security Passkey'}</div>
                      <div className="as-passkey-date-minimal">Added {new Date(pk.createdAt).toLocaleDateString()}</div>
                    </div>
                    <button type="button" className="ep-social-remove-minimal" onClick={() => handleDeletePasskey(pk.id)} title="Remove Passkey">
                      <X size={14}/>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {window.PublicKeyCredential && (
              <div className="as-action-row-minimal">
                <input
                  type="text"
                  placeholder="Device nickname (optional, e.g. MacBook)"
                  value={deviceName}
                  onChange={e => setDeviceName(e.target.value)}
                  className="ep-input-minimal"
                />
                <button
                  type="button"
                  className="ep-save-minimal"
                  onClick={handleRegisterPasskey}
                  disabled={registeringPasskey}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  {registeringPasskey ? 'Registering...' : 'Add Passkey'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Authenticator App (TOTP) */}
        <div className="ep-form-minimal">
          <div className="ep-group-minimal">
            <div className="ep-label-row">
              <label className="ep-label-minimal">Authenticator App (2FA)</label>
              <span className={`ep-status-minimal ${totpEnabled ? 'is-ok' : 'is-checking'}`}>
                {totpEnabled ? 'Active' : 'Disabled'}
              </span>
            </div>
            <p className="as-desc-minimal">Protect your sign in with 6-digit verification codes generated by authenticator apps like Google Authenticator, Authy, or 1Password.</p>

            {totpEnabled ? (
              <div className="as-row-minimal">
                <span className="as-desc-minimal" style={{ margin: 0 }}>Two-factor authentication protection is active on your account.</span>
                <button
                  type="button"
                  className="ep-cancel-minimal"
                  onClick={() => { setDisableTotpModalOpen(true); setDisableTotpPassword(''); }}
                >
                  Disable 2FA
                </button>
              </div>
            ) : totpSetupData ? (
              <div className="as-totp-setup-minimal">
                <p className="as-desc-minimal">1. Scan this QR code with Google Authenticator or Authy:</p>
                <div className="as-qr-box-minimal">
                  <img src={totpSetupData.qrCodeDataUrl} alt="TOTP QR Code" />
                  <div>
                    <div className="ep-label-hint-minimal" style={{ marginLeft: 0 }}>Secret Setup Key:</div>
                    <code className="as-code-minimal">{totpSetupData.secret}</code>
                  </div>
                </div>
                <form onSubmit={handleConfirmTotpSetup} className="as-action-row-minimal">
                  <input
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={totpCodeInput}
                    onChange={e => setTotpCodeInput(e.target.value)}
                    className="ep-input-minimal"
                    required
                  />
                  <button type="submit" className="ep-save-minimal" disabled={verifyingTotp} style={{ whiteSpace: 'nowrap' }}>
                    {verifyingTotp ? 'Verifying...' : 'Enable 2FA'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="as-row-minimal">
                <span className="as-desc-minimal" style={{ margin: 0 }}>No authenticator app configured. Click Set Up to get started.</span>
                <button
                  type="button"
                  className="ep-save-minimal"
                  onClick={handleStartTotpSetup}
                  disabled={settingUpTotp}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  {settingUpTotp ? 'Setting up...' : 'Set Up 2FA'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Section 3: Change Password */}
        <div className="ep-form-minimal">
          <form onSubmit={handleChangePassword} className="ep-group-minimal">
            <div className="ep-label-row">
              <label className="ep-label-minimal">Change Password</label>
              <span className="ep-status-minimal is-ok">Security</span>
            </div>
            <p className="as-desc-minimal">Update your account password. Must be at least 6 characters long.</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Current Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  className="ep-input-minimal"
                  style={{ width: '100%' }}
                />
              </div>

              <div className="as-grid-2col">
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>New Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="ep-input-minimal"
                    style={{ width: '100%' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Confirm New Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="ep-input-minimal"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <div className="as-submit-row">
                <button
                  type="submit"
                  className="ep-save-minimal"
                  disabled={changingPassword}
                >
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Section 3: Danger Zone */}
        <div className="ep-form-minimal">
          <div className="ep-group-minimal">
            <label className="ep-label-minimal" style={{ color: '#ef4444' }}>Danger Zone</label>
            <p className="as-desc-minimal">Permanently delete your Browsey account, saved bookmarks, listed websites, and all associated personal data.</p>
            <div className="as-row-minimal">
              <span className="as-desc-minimal" style={{ margin: 0 }}>This action is permanent and cannot be undone.</span>
              <button
                type="button"
                className="as-btn-danger-link"
                onClick={() => { setDeleteModalOpen(true); setDeletePassword(''); }}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Disable TOTP Modal */}
      {disableTotpModalOpen && (
        <div className="modal-backdrop image-crop-backdrop" onClick={() => setDisableTotpModalOpen(false)}>
          <div className="modal-dialog image-crop-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="crop-modal-header">
              <div>
                <h3>Disable <em>2FA.</em></h3>
                <p>Confirm your password to turn off 2FA protection.</p>
              </div>
              <button className="crop-close-btn" onClick={() => setDisableTotpModalOpen(false)} type="button" title="Close">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleDisableTotp} className="ep-group-minimal">
              <label className="ep-label-minimal">Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={disableTotpPassword}
                onChange={e => setDisableTotpPassword(e.target.value)}
                className="ep-input-minimal"
                required
                autoFocus
              />
              <div className="ep-footer-minimal" style={{ marginTop: '16px' }}>
                <button type="button" className="ep-cancel-minimal" onClick={() => setDisableTotpModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="ep-save-minimal" disabled={disablingTotp}>
                  {disablingTotp ? 'Disabling...' : 'Disable 2FA'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {deleteModalOpen && (
        <div className="modal-backdrop image-crop-backdrop" onClick={() => setDeleteModalOpen(false)}>
          <div className="modal-dialog image-crop-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div className="crop-modal-header">
              <div>
                <h3>Delete <em>account.</em></h3>
                <p>Are you sure you want to delete @{user.username}?</p>
              </div>
              <button className="crop-close-btn" onClick={() => setDeleteModalOpen(false)} type="button" title="Close">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleDeleteAccount} className="ep-group-minimal">
              <label className="ep-label-minimal">Confirm Password</label>
              <input
                type="password"
                placeholder="Enter your password to confirm"
                value={deletePassword}
                onChange={e => setDeletePassword(e.target.value)}
                className="ep-input-minimal"
                required
                autoFocus
              />
              <div className="ep-footer-minimal" style={{ marginTop: '16px' }}>
                <button type="button" className="ep-cancel-minimal" onClick={() => setDeleteModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="ep-save-minimal" style={{ background: '#ef4444', color: '#ffffff' }} disabled={deletingAccount}>
                  {deletingAccount ? 'Deleting...' : 'Permanently Delete'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
