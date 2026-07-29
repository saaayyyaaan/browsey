import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Arrow, Spark, Plus, X, Globe, User, Check } from '../components/Icons';
import { useStore } from '../store';
import * as api from '../api';
import { getInitialAvatar } from '../data/utils';
import ImageCropModal from '../components/ImageCropModal';

// Helper for rendering social platform icons
function SocialIcon({ platform, size = 16 }) {
  const p = (platform || '').toLowerCase();
  if (p === 'github') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>;
  }
  if (p === 'instagram') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
  }
  if (p === 'x' || p === 'twitter') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
  }
  if (p === 'facebook') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>;
  }
  if (p === 'linkedin') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>;
  }
  if (p === 'youtube') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>;
  }
  if (p === 'discord') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>;
  }
  return <Globe size={size} />;
}

const SOCIAL_PLATFORMS = [
  { id: 'github', label: 'GitHub' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'x', label: 'X / Twitter' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'discord', label: 'Discord' },
  { id: 'website', label: 'Website' },
  { id: 'other', label: 'Other' },
];

function PlatformDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const current = SOCIAL_PLATFORMS.find(p => p.id === value) || SOCIAL_PLATFORMS[0];

  return (
    <div className="custom-platform-dropdown" ref={ref}>
      <button
        type="button"
        className={`platform-dropdown-trigger ${open ? 'active' : ''}`}
        onClick={() => setOpen(!open)}
      >
        <SocialIcon platform={current.id} size={15} />
        <span>{current.label}</span>
        <svg className="dropdown-chevron" width="12" height="12" viewBox="0 0 16 16" fill="none">
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {open && (
        <div className="platform-dropdown-menu">
          {SOCIAL_PLATFORMS.map(p => (
            <button
              key={p.id}
              type="button"
              className={`platform-dropdown-item ${p.id === value ? 'selected' : ''}`}
              onClick={() => { onChange(p.id); setOpen(false); }}
            >
              <SocialIcon platform={p.id} size={15} />
              <span>{p.label}</span>
              {p.id === value && <Check size={14} className="check-icon" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function EditProfilePage() {
  const { user, setUser, notify, openAuthModal, openVerifyModal, requireVerification } = useStore();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [socialLinks, setSocialLinks] = useState([]);

  const [usernameStatus, setUsernameStatus] = useState({ checking: false, available: null, reason: '' });

  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [error, setError] = useState('');

  const avatarInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setDisplayName(user.displayName || '');
      setBio(user.bio || '');
      setAvatarUrl(user.avatarUrl || '');
      setBannerUrl(user.bannerUrl || '');
      setSocialLinks(user.socialLinks || []);
    } else {
      openAuthModal('login');
      notify('Please sign in to edit your profile');
    }
  }, [user]);

  // Debounced live username availability check
  useEffect(() => {
    if (!username) {
      setUsernameStatus({ checking: false, available: false, reason: 'Username is required' });
      return;
    }
    const clean = username.toLowerCase().trim();
    if (!/^[a-z0-9]+$/.test(clean)) {
      setUsernameStatus({ checking: false, available: false, reason: 'Letters and numbers only' });
      return;
    }
    if (clean.length < 3) {
      setUsernameStatus({ checking: false, available: false, reason: 'Minimum 3 characters' });
      return;
    }

    if (user && clean === user.username) {
      setUsernameStatus({ checking: false, available: true, isCurrent: true, reason: 'Current' });
      return;
    }

    setUsernameStatus({ checking: true, available: null, reason: 'Checking...' });
    const timer = setTimeout(async () => {
      try {
        const res = await api.checkUsernameAvailability(clean);
        setUsernameStatus({ checking: false, available: res.available, reason: res.reason, isCurrent: res.isCurrent });
      } catch (err) {
        setUsernameStatus({ checking: false, available: null, reason: '' });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [username, user]);

  if (!user) {
    return (
      <div className="ep-page">
        <div className="empty-state">
          <h2>Sign in required</h2>
          <p>Please sign in to access your profile settings.</p>
          <button className="ep-btn-dark" onClick={() => openAuthModal('login')} style={{ marginTop: 12 }}>
            Sign In
          </button>
        </div>
      </div>
    );
  }

  function handleAddSocialLink() {
    setSocialLinks(s => [...s, { platform: 'github', url: '' }]);
  }

  function handleUpdateSocialLink(index, key, value) {
    setSocialLinks(s => {
      const copy = [...s];
      copy[index] = { ...copy[index], [key]: value };
      return copy;
    });
  }

  function handleRemoveSocialLink(index) {
    setSocialLinks(s => s.filter((_, i) => i !== index));
  }

  const [cropModal, setCropModal] = useState({ open: false, file: null, type: 'avatar' });

  function handleAvatarSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Profile picture must be 5MB or smaller. Please select an image under 5MB.');
      if (avatarInputRef.current) avatarInputRef.current.value = '';
      return;
    }
    setError('');
    setCropModal({ open: true, file, type: 'avatar' });
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  }

  function handleBannerSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError('Banner image must be 10MB or smaller. Please select an image under 10MB.');
      if (bannerInputRef.current) bannerInputRef.current.value = '';
      return;
    }
    setError('');
    setCropModal({ open: true, file, type: 'banner' });
    if (bannerInputRef.current) bannerInputRef.current.value = '';
  }

  async function handleCropComplete(croppedFile) {
    const isAvatar = cropModal.type === 'avatar';
    setCropModal({ open: false, file: null, type: 'avatar' });

    if (isAvatar) {
      setUploadingAvatar(true);
      setError('');
      try {
        const url = await api.uploadImage(croppedFile, 'avatars');
        setAvatarUrl(url);
      } catch (err) {
        setError(err.message || 'Failed to upload avatar');
      } finally {
        setUploadingAvatar(false);
      }
    } else {
      setUploadingBanner(true);
      setError('');
      try {
        const url = await api.uploadImage(croppedFile, 'banners');
        setBannerUrl(url);
      } catch (err) {
        setError(err.message || 'Failed to upload banner');
      } finally {
        setUploadingBanner(false);
      }
    }
  }

  async function handleSave(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!requireVerification('edit your profile', handleSave)) return;
    if (!displayName.trim()) { setError('Display name is required'); return; }
    if (!username.trim()) { setError('Username is required'); return; }
    if (usernameStatus.available === false) { setError(usernameStatus.reason || 'Username is not available'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await api.updateProfile({
        username: username.trim(),
        displayName: displayName.trim(),
        bio: bio.trim(),
        avatarUrl: avatarUrl.trim(),
        bannerUrl: bannerUrl.trim(),
        socialLinks: socialLinks.filter(l => l.url && l.url.trim()),
      });
      setUser(res.user);
      notify('Profile saved successfully!');
      navigate(`/profile/${res.user.username}`);
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  }

  const avatarPreview = avatarUrl || getInitialAvatar(displayName || user.displayName || 'U');

  return (
    <div className="ep-page">
      {/* Header */}
      <div className="ep-header">
        <Link to={`/profile/${user.username}`} className="ep-back-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          Back
        </Link>
        <h1 className="ep-header-title">Edit <em>profile.</em></h1>
        <p className="ep-header-subtitle">Customize your public presentation, avatar, banner image, and social media handles.</p>
        
        <div className="ep-tabs">
          <Link to="/settings/profile" className="ep-tab active">Edit Profile</Link>
          <Link to="/settings/account" className="ep-tab">Account Security</Link>
        </div>
      </div>

      {error && (
        <div className="ep-error">
          <span>{error}</span>
        </div>
      )}

      <div className="ep-two-col">
        {/* LEFT COLUMN: Live Profile Preview */}
        <div className="ep-preview-col">
          <div className="ep-preview-label">Live Preview</div>
          <div className="ep-preview-card">
            <div
              className="ep-preview-banner"
              style={bannerUrl ? { backgroundImage: `url(${bannerUrl})` } : {}}
            >
              {!bannerUrl && <div className="ep-preview-banner-placeholder" />}
            </div>

            <div className="ep-preview-content">
              <div className="ep-preview-avatar-area">
                <img src={avatarPreview} alt="Avatar" className="ep-preview-avatar" />
                {user.isVerified && (
                  <div className="ep-preview-verified-badge">✓</div>
                )}
              </div>

              <div className="ep-preview-info">
                <h2 className="ep-preview-name">{displayName || user.displayName || 'Your Name'}</h2>
                <p className="ep-preview-username">@{username || user.username || 'username'}</p>
                {bio && <p className="ep-preview-bio">{bio}</p>}

                {socialLinks.filter(s => s.url).length > 0 && (
                  <div className="ep-preview-socials">
                    {socialLinks.filter(s => s.url).map((s, i) => (
                      <span key={i} className="ep-preview-social-pill">
                        <SocialIcon platform={s.platform} size={12} />
                        <span>{s.platform}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Ultra-Minimal Form */}
        <form onSubmit={handleSave} className="ep-form-minimal">          {/* Banner & Avatar Visuals */}
          <div className="ep-group-minimal">
            <label className="ep-label-minimal">
              Banner Image <span className="ep-label-hint-minimal">(3:1 ratio, Max 10MB)</span>
            </label>
            <div
              className="ep-banner-box-minimal"
              style={bannerUrl ? { backgroundImage: `url(${bannerUrl})` } : {}}
              onClick={() => bannerInputRef.current?.click()}
            >
              <div className="ep-media-hover-overlay">
                <span className="ep-hover-action-text">{uploadingBanner ? 'Uploading...' : 'Change'}</span>
                {bannerUrl && (
                  <button
                    type="button"
                    className="ep-hover-remove-btn"
                    onClick={(e) => { e.stopPropagation(); setBannerUrl(''); }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
            <input type="file" ref={bannerInputRef} onChange={handleBannerSelect} accept="image/*" style={{ display: 'none' }} />
          </div>

          <div className="ep-group-minimal">
            <label className="ep-label-minimal">
              Avatar <span className="ep-label-hint-minimal">(Max 5MB)</span>
            </label>
            <div
              className="ep-avatar-box-minimal"
              onClick={() => avatarInputRef.current?.click()}
            >
              <img src={avatarPreview} alt="Avatar" className="ep-avatar-img-minimal" />
              <div className="ep-media-hover-overlay">
                <span className="ep-hover-action-text">{uploadingAvatar ? 'Uploading...' : 'Change'}</span>
                {avatarUrl && (
                  <button
                    type="button"
                    className="ep-hover-remove-btn"
                    onClick={(e) => { e.stopPropagation(); setAvatarUrl(''); }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
            <input type="file" ref={avatarInputRef} onChange={handleAvatarSelect} accept="image/*" style={{ display: 'none' }} />
          </div>

          {/* Form Fields */}
          <div className="ep-group-minimal">
            <label className="ep-label-minimal">Display Name</label>
            <input
              type="text"
              className="ep-input-minimal"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="Display Name"
              required
            />
          </div>

          <div className="ep-group-minimal">
            <div className="ep-label-row">
              <label className="ep-label-minimal">Username</label>
              {usernameStatus.reason && (
                <span className={`ep-status-minimal ${usernameStatus.available ? 'is-ok' : (usernameStatus.checking ? 'is-checking' : 'is-err')}`}>
                  {usernameStatus.checking ? 'Checking...' : (usernameStatus.isCurrent ? 'Current' : (usernameStatus.available ? `✓ Available` : usernameStatus.reason))}
                </span>
              )}
            </div>
            <div className="ep-username-input-wrap">
              <span className="ep-username-at">@</span>
              <input
                type="text"
                className="ep-input-minimal ep-username-field"
                value={username}
                onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                placeholder="username"
                required
              />
            </div>
          </div>

          <div className="ep-group-minimal">
            <div className="ep-label-row">
              <label className="ep-label-minimal">Bio</label>
              <span className="ep-counter-minimal">{bio.length}/180</span>
            </div>
            <textarea
              className="ep-textarea-minimal"
              placeholder="Short bio..."
              value={bio}
              onChange={e => setBio(e.target.value)}
              rows={3}
              maxLength={180}
            />
          </div>

          {/* Social Links */}
          <div className="ep-group-minimal">
            <label className="ep-label-minimal">Social Links</label>
            <div className="ep-socials-minimal">
              {socialLinks.map((link, i) => (
                <div key={i} className="ep-social-item-minimal">
                  <PlatformDropdown
                    value={link.platform}
                    onChange={val => handleUpdateSocialLink(i, 'platform', val)}
                  />
                  <input
                    type="text"
                    placeholder="https://..."
                    value={link.url}
                    onChange={e => handleUpdateSocialLink(i, 'url', e.target.value)}
                    className="ep-input-minimal"
                  />
                  <button type="button" className="ep-social-remove-minimal" onClick={() => handleRemoveSocialLink(i)} title="Remove link">
                    <X size={14}/>
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="ep-add-link-minimal" onClick={handleAddSocialLink}>
              + Add Link
            </button>
          </div>

          {/* Footer Actions */}
          <div className="ep-footer-minimal">
            <Link to={`/profile/${user.username}`} className="ep-cancel-minimal">
              Cancel
            </Link>
            <button type="submit" className="ep-save-minimal" disabled={loading}>
              {loading ? 'Saving...' : 'Save Profile'}
            </button>
          </div>

        </form>
      </div>

      {cropModal.open && (
        <ImageCropModal
          file={cropModal.file}
          type={cropModal.type}
          onCancel={() => setCropModal({ open: false, file: null, type: 'avatar' })}
          onCropComplete={handleCropComplete}
        />
      )}
    </div>
  );
}
