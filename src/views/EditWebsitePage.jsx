'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams } from '../compat/router';
import { ChevronLeft, Upload, X, Plus, Check, Globe, Spark, SocialIcon } from '../components/Icons';

import CustomSelect from '../components/CustomSelect';
import { useStore } from '../store';
import * as api from '../api';
import ImageCropModal from '../components/ImageCropModal';
import UnsavedChangesModal from '../components/UnsavedChangesModal';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';

const PRICING_OPTIONS = [
  { value: 'Free', label: 'Free' },
  { value: 'Freemium', label: 'Freemium' },
  { value: 'Paid', label: 'Paid' },
  { value: 'Open Source', label: 'Open Source' },
  { value: 'Contact for Pricing', label: 'Contact for Pricing' }
];

export default function EditWebsitePage() {
  const { slug, id } = useParams();
  const siteIdentifier = slug || id;
  const navigate = useNavigate();
  const { user, notify, openAuthModal } = useStore();

  const [site, setSite] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);
  const [error, setError] = useState('');
  const [categoriesList, setCategoriesList] = useState([]);

  // Form Field States
  const [editName, setEditName] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editTagline, setEditTagline] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPricing, setEditPricing] = useState('Free');
  const [editFavicon, setEditFavicon] = useState('');
  const [editCover, setEditCover] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editScreenshots, setEditScreenshots] = useState([]);
  const [editDemoVideo, setEditDemoVideo] = useState('');
  const [editTagsInput, setEditTagsInput] = useState('');
  const [editSocials, setEditSocials] = useState({ twitter: '', github: '', discord: '', linkedin: '' });

  // Slug check state
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugStatus, setSlugStatus] = useState(null);

  // File Upload State & Crop Modal
  const [uploadingImage, setUploadingImage] = useState(false);
  const [cropModal, setCropModal] = useState({ open: false, file: null, target: 'cover' });
  const [validationErrors, setValidationErrors] = useState({});

  const logoInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const screenshotInputRef = useRef(null);

  // Track unsaved dirty changes
  const isDirty = Boolean(
    site && (
      editName !== (site.name || '') ||
      editSlug !== (site.slug || '') ||
      editTagline !== (site.tagline || '') ||
      editDescription !== (site.description || '') ||
      editFavicon !== (site.favicon || '') ||
      editCover !== (site.coverImage || '') ||
      editCategoryId !== (site.categoryId || '')
    )
  );

  const { showPromptModal, confirmNavigation, handleConfirmLeave, handleCancelStay } = useUnsavedChanges(isDirty);

  // Fetch Categories on Mount
  useEffect(() => {
    api.getAllCategories().then(c => setCategoriesList(c || [])).catch(() => {});
  }, []);

  // Fetch Website Details on Mount or Param Change
  useEffect(() => {
    if (!siteIdentifier) return;
    setFetching(true);
    setError('');

    let fetchPromise = api.getWebsiteBySlug(siteIdentifier);

    fetchPromise
      .then(res => {
        if (res) {
          setSite(res);
          setEditName(res.name || '');
          setEditSlug(res.slug || '');
          setEditTagline(res.tagline || '');
          setEditDescription(res.description || '');
          setEditPricing(res.pricing || 'Free');
          setEditFavicon(res.favicon || '');
          setEditCover(res.coverImage || res.coverImageUrl || '');
          setEditCategoryId(res.categoryId || (res.categories && res.categories[0]) || '');
          setEditScreenshots(Array.isArray(res.screenshots) ? res.screenshots : []);
          setEditDemoVideo(res.demoVideo || '');
          setEditTagsInput(Array.isArray(res.tags) ? res.tags.join(', ') : (typeof res.tags === 'string' ? res.tags : ''));
          setEditSocials(res.socialLinks || { twitter: '', github: '', discord: '', linkedin: '' });
        } else {
          setError('Website not found.');
        }
      })
      .catch(err => {
        setError(err.message || 'Failed to load website details.');
      })
      .finally(() => {
        setFetching(false);
      });
  }, [siteIdentifier]);

  // Auth requirement check
  useEffect(() => {
    if (!fetching && !user) {
      openAuthModal('login');
      notify('Please sign in to edit website page');
    }
  }, [fetching, user]);

  // Handle Slug Change with Debounced API Verification
  function handleSlugChange(val) {
    const sanitized = val.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-');
    setEditSlug(sanitized);

    if (!sanitized) {
      setSlugStatus(null);
      return;
    }

    if (site && sanitized === site.slug) {
      setSlugStatus({ available: true, message: 'Current website URL' });
      return;
    }

    setSlugChecking(true);
    const timer = setTimeout(() => {
      if (typeof api.checkWebsiteSlug === 'function') {
        api.checkWebsiteSlug(sanitized, site?.id)
          .then(res => {
            setSlugStatus(res);
            setSlugChecking(false);
          })
          .catch(() => setSlugChecking(false));
      } else {
        setSlugChecking(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }

  // File Selector Handlers
  function handleLogoFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notify('Logo image file exceeds 5MB size limit.');
      return;
    }
    setCropModal({ open: true, file, target: 'logo' });
    if (logoInputRef.current) logoInputRef.current.value = '';
  }

  function handleCoverFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      notify('Cover art image exceeds 10MB size limit.');
      return;
    }
    setCropModal({ open: true, file, target: 'cover' });
    if (coverInputRef.current) coverInputRef.current.value = '';
  }

  async function handleScreenshotFileSelect(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (editScreenshots.length + files.length > 5) {
      notify('You can upload a maximum of 5 screenshots');
      return;
    }
    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        notify(`File "${file.name}" exceeds 5MB size limit.`);
        return;
      }
    }

    setUploadingImage(true);
    try {
      const newUrls = await Promise.all(
        files.map(file => api.uploadImage(file, 'screenshots'))
      );
      setEditScreenshots(prev => [...prev, ...newUrls].slice(0, 5));
      notify('Screenshots uploaded successfully!');
    } catch (err) {
      notify('Failed to upload screenshots: ' + err.message);
    } finally {
      setUploadingImage(false);
      if (screenshotInputRef.current) screenshotInputRef.current.value = '';
    }
  }

  async function handleCropComplete(croppedFile) {
    const isLogo = cropModal.target === 'logo';
    setCropModal({ open: false, file: null, target: 'cover' });
    setUploadingImage(true);
    try {
      const uploadedUrl = await api.uploadImage(croppedFile, isLogo ? 'logos' : 'covers');
      if (isLogo) {
        setEditFavicon(uploadedUrl);
        notify('Website logo updated!');
      } else {
        setEditCover(uploadedUrl);
        notify('Website cover art updated!');
      }
    } catch (err) {
      notify('Failed to upload image: ' + err.message);
    } finally {
      setUploadingImage(false);
    }
  }

  // Save Website Edits
  async function handleSaveWebsiteEdits(e) {
    e.preventDefault();
    const errs = {};
    if (!editName.trim()) errs.name = 'Website Name is required';
    if (!editTagline.trim()) errs.tagline = 'Tagline is required';
    if (!editDescription.trim()) errs.description = 'Description is required';
    if (!editCategoryId) errs.category = 'Category is required';

    setValidationErrors(errs);
    if (Object.keys(errs).length > 0) {
      notify('Please fill in all required fields (*)', 'error');
      return;
    }

    if (slugStatus && !slugStatus.available) {
      notify('Please choose a valid and available custom URL slug');
      return;
    }

    setSavingEdit(true);
    try {
      const updated = await api.updateWebsite(site.id, {
        name: editName,
        slug: editSlug,
        tagline: editTagline,
        description: editDescription,
        pricing: editPricing,
        favicon: editFavicon,
        coverImage: editCover,
        categoryId: editCategoryId,
        screenshots: editScreenshots,
        demoVideo: editDemoVideo,
        tags: editTagsInput,
        socialLinks: editSocials,
      });

      notify('Website listing updated successfully!');
      const targetSlug = updated?.slug || editSlug || site.slug;
      navigate(`/website/${targetSlug}`);
    } catch (err) {
      notify('Failed to update website: ' + err.message);
    } finally {
      setSavingEdit(false);
    }
  }

  if (fetching) {
    return (
      <div className="submit-page edit-website-page skeleton-edit-container" style={{ maxWidth: 880, margin: '0 auto', padding: '36px 20px 120px' }}>
        {/* Back button link skeleton */}
        <div style={{ marginBottom: 24 }}>
          <div className="skeleton-line" style={{ width: 140, height: 22, borderRadius: 8 }} />
        </div>

        {/* Header section skeleton */}
        <div style={{ marginBottom: 32 }}>
          <div className="skeleton-title" style={{ width: '60%', maxWidth: 240, height: 32, borderRadius: 8, marginBottom: 12 }} />
          <div className="skeleton-line" style={{ width: '85%', maxWidth: 380, height: 16, borderRadius: 6 }} />
        </div>

        {/* Main form card skeleton */}
        <div
          style={{
            background: 'var(--card-bg)',
            border: '1px solid var(--border)',
            borderRadius: 24,
            padding: '28px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
            boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
          }}
        >
          {/* Images Upload Section Skeleton */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="skeleton-line" style={{ width: 110, height: 14, borderRadius: 4 }} />
            <div className="skeleton-image-upload-row" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="skeleton-line" style={{ width: 72, height: 72, borderRadius: '50%', flexShrink: 0 }} />
              <div className="skeleton-line" style={{ flex: 1, minWidth: 200, height: 110, borderRadius: 16 }} />
            </div>
          </div>

          {/* Input Fields Skeletons */}
          {[
            { labelWidth: 120, height: 48 },
            { labelWidth: 160, height: 48 },
            { labelWidth: 100, height: 48 },
            { labelWidth: 180, height: 48 },
            { labelWidth: 140, height: 120 }, // Description
            { labelWidth: 110, height: 48 }, // Pricing
          ].map((field, idx) => (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="skeleton-line" style={{ width: field.labelWidth, height: 14, borderRadius: 4 }} />
              <div className="skeleton-line" style={{ width: '100%', height: field.height, borderRadius: 14 }} />
            </div>
          ))}

          {/* Save button skeleton */}
          <div style={{ marginTop: 8 }}>
            <div className="skeleton-line" style={{ width: '100%', height: 50, borderRadius: 9999 }} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !site) {
    return (
      <div className="submit-page" style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center', padding: '80px 20px' }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>{error || 'Website Not Found'}</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 24 }}>The website listing you are trying to edit does not exist or has been removed.</p>
        <Link to="/explore" className="dark-button" style={{ display: 'inline-flex', padding: '12px 24px', borderRadius: 9999 }}>
          Back to Explore
        </Link>
      </div>
    );
  }

  return (
    <div className="submit-page edit-website-page" style={{ maxWidth: 880, margin: '0 auto', padding: '36px 20px 120px' }}>
      {/* Top Navigation Back Bar */}
      <div style={{ marginBottom: 24 }}>
        <Link
          to={`/website/${site.slug || site.id}`}
          className="ep-back-link"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13.5,
            fontWeight: 600,
            color: 'var(--muted)',
            textDecoration: 'none',
            transition: 'color 0.15s ease'
          }}
        >
          <ChevronLeft size={16} /> Back to Website Page
        </Link>
      </div>

      {/* Page Title Header */}
      <div style={{ marginBottom: 32 }}>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
          EDIT DIRECTORY ENTRY
        </span>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(28px, 4vw, 38px)', fontWeight: 400, margin: '0 0 8px', color: 'var(--ink)', lineHeight: 1.15 }}>
          Edit website <em>listing.</em>
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 14.5, margin: 0, maxWidth: 600, lineHeight: 1.5 }}>
          Update profile info, branding, custom slug, categorisation, and media showcase for <strong>{site.name}</strong>.
        </p>
      </div>

      {/* Main Form Container Card */}
      <div className="submit-form-card" style={{ padding: '32px', background: '#050505', border: '1px solid #181818', borderRadius: 0 }}>
        <form onSubmit={handleSaveWebsiteEdits} style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          
          {/* Website Logo / Icon */}
          <div className="sp-field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span className="sp-label" style={{ margin: 0 }}>Website Logo</span>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>1:1 Aspect Ratio (Square, Max 5MB)</span>
            </div>
            <div
              className="ep-avatar-box-minimal"
              onClick={() => logoInputRef.current?.click()}
              style={{
                width: 90,
                height: 90,
                borderRadius: 0,
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                border: '1px dashed #282828',
                background: '#0e0e0e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {editFavicon ? (
                <>
                  <img src={editFavicon} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setEditFavicon(''); }}
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      background: 'rgba(0,0,0,0.65)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '50%',
                      width: 22,
                      height: 22,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                    title="Remove logo"
                  >
                    <X size={13} />
                  </button>
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, color: 'var(--muted)' }}>
                  <Upload size={18} />
                  <span style={{ fontSize: 10, fontWeight: 600 }}>Upload Logo</span>
                </div>
              )}
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoFileSelect}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          {/* Cover Art Banner (3:1 Widescreen) */}
          <div className="sp-field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span className="sp-label" style={{ margin: 0 }}>Cover Art</span>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>3:1 Aspect Ratio (e.g. 1200x400, Max 10MB)</span>
            </div>
            <div
              className="ep-banner-box-minimal"
              onClick={() => coverInputRef.current?.click()}
              style={{
                width: '100%',
                aspectRatio: '3 / 1',
                maxHeight: 240,
                borderRadius: 0,
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                border: '1px dashed #282828',
                background: editCover ? `url(${editCover}) center/cover no-repeat` : '#0e0e0e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {!editCover && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: 'var(--muted)' }}>
                  <Upload size={22} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>Click to upload cover art image</span>
                </div>
              )}
              {editCover && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setEditCover(''); }}
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    background: 'rgba(0,0,0,0.65)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '50%',
                    width: 26,
                    height: 26,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                  title="Remove cover art"
                >
                  <X size={14} />
                </button>
              )}
              <input type="file" ref={coverInputRef} onChange={handleCoverFileSelect} accept="image/*" style={{ display: 'none' }} />
            </div>
          </div>

          {/* Website Name */}
          <div className="sp-field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="sp-label">Website Name <span style={{ color: '#ef4444' }}>*</span></span>
              {validationErrors.name && <span style={{ color: '#ef4444', fontSize: 11.5, fontWeight: 500 }}>Required</span>}
            </div>
            <input
              type="text"
              value={editName}
              onChange={e => { setEditName(e.target.value); if (validationErrors.name) setValidationErrors(prev => ({...prev, name: undefined})); }}
              placeholder="e.g. Linear"
              className="sp-input"
              required
            />
          </div>

          {/* Custom Page URL Slug */}
          <div className="sp-field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span className="sp-label" style={{ margin: 0 }}>Custom Page URL Slug</span>
              {slugChecking && <span style={{ fontSize: 11, color: 'var(--muted)' }}>Checking availability...</span>}
              {!slugChecking && slugStatus && (
                <span style={{ fontSize: 11, fontWeight: 600, color: slugStatus.available ? '#10b981' : '#ef4444' }}>
                  {slugStatus.available ? '✓ ' + slugStatus.message : '✕ ' + slugStatus.message}
                </span>
              )}
            </div>
            <div
              className="sp-input"
              style={{
                display: 'flex',
                alignItems: 'center',
                paddingLeft: 16,
                paddingRight: 0,
                overflow: 'hidden',
                background: '#0E0E0E',
                borderColor: slugStatus ? (slugStatus.available ? '#10b981' : '#ef4444') : undefined
              }}
            >
              <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 500, whiteSpace: 'nowrap', userSelect: 'none' }}>
                browsey.io/website/
              </span>
              <input
                type="text"
                value={editSlug}
                onChange={e => handleSlugChange(e.target.value)}
                placeholder="my-custom-slug"
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  paddingLeft: 4,
                  paddingRight: 16,
                  flex: 1,
                  fontSize: 14.5,
                  color: 'var(--ink)',
                  height: '100%'
                }}
                required
              />
            </div>
          </div>

          {/* Category Selector */}
          <div className="sp-field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="sp-label">Category <span style={{ color: '#ef4444' }}>*</span></span>
              {validationErrors.category && <span style={{ color: '#ef4444', fontSize: 11.5, fontWeight: 500 }}>Required</span>}
            </div>
            <CustomSelect
              value={editCategoryId}
              onChange={val => { setEditCategoryId(val); if (validationErrors.category) setValidationErrors(prev => ({...prev, category: undefined})); }}
              options={[
                { value: '', label: '-- Select Category --' },
                ...categoriesList.map(c => ({ value: c.id || c.slug, label: c.name }))
              ]}
              height="48px"
              fontSize="13.5px"
            />
          </div>

          {/* Short Tagline */}
          <div className="sp-field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="sp-label">Short Tagline (1-2 Sentences) <span style={{ color: '#ef4444' }}>*</span></span>
              {validationErrors.tagline && <span style={{ color: '#ef4444', fontSize: 11.5, fontWeight: 500 }}>Required</span>}
            </div>
            <input
              type="text"
              value={editTagline}
              onChange={e => { setEditTagline(e.target.value); if (validationErrors.tagline) setValidationErrors(prev => ({...prev, tagline: undefined})); }}
              placeholder="e.g. Purpose-built tool for modern software development"
              className="sp-input"
              style={{ background: '#0E0E0E' }}
              required
            />
          </div>

          {/* Detailed Description */}
          <div className="sp-field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="sp-label">Detailed Description <span style={{ color: '#ef4444' }}>*</span></span>
              {validationErrors.description && <span style={{ color: '#ef4444', fontSize: 11.5, fontWeight: 500 }}>Required</span>}
            </div>
            <textarea
              placeholder="Comprehensive overview of what this website does, key features, workflow, and capabilities..."
              rows={5}
              value={editDescription}
              onChange={e => { setEditDescription(e.target.value); if (validationErrors.description) setValidationErrors(prev => ({...prev, description: undefined})); }}
              className="sp-textarea"
              style={{ background: '#0E0E0E' }}
              required
            />
          </div>

          {/* Pricing Model */}
          <div className="sp-field-group">
            <span className="sp-label">Pricing Model</span>
            <CustomSelect
              value={editPricing}
              onChange={val => setEditPricing(val)}
              options={PRICING_OPTIONS}
              placeholder="Select pricing model"
              height="48px"
              fontSize="13.5px"
            />
          </div>

          {/* SEO Tags */}
          <div className="sp-field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span className="sp-label" style={{ margin: 0 }}>SEO Tags</span>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>Separated by commas (Max 5 tags)</span>
            </div>
            <input
              type="text"
              value={editTagsInput}
              onChange={e => setEditTagsInput(e.target.value)}
              placeholder="e.g. design, ai, developer-tools, portfolio, open-source"
              className="sp-input"
            />
            {editTagsInput.trim() && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                {editTagsInput.split(',').map(t => t.trim().toLowerCase().replace(/^#/, '')).filter(Boolean).slice(0, 5).map((tag, idx) => (
                  <span key={idx} style={{ fontSize: 11.5, padding: '3px 10px', borderRadius: 14, background: 'var(--subtle)', border: '1px solid var(--line)', color: 'var(--ink)', fontWeight: 500 }}>
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Screenshots Gallery (Max 5) */}
          <div className="sp-field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span className="sp-label" style={{ margin: 0 }}>Screenshots Showcase</span>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>Max 5 images (5MB max each)</span>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              {editScreenshots.map((url, idx) => (
                <div key={idx} style={{ position: 'relative', width: 110, height: 70, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--line)' }}>
                  <img src={url} alt={`Screenshot ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button
                    type="button"
                    onClick={() => setEditScreenshots(prev => prev.filter((_, i) => i !== idx))}
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      background: 'rgba(0,0,0,0.65)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '50%',
                      width: 20,
                      height: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                    title="Remove screenshot"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {editScreenshots.length < 5 && (
                <div
                  onClick={() => screenshotInputRef.current?.click()}
                  style={{
                    width: 110,
                    height: 70,
                    borderRadius: 12,
                    border: '1.5px dashed var(--line)',
                    background: 'var(--paper, #f7f7f4)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'var(--muted)'
                  }}
                >
                  <Plus size={18} />
                  <span style={{ fontSize: 11, fontWeight: 600, marginTop: 2 }}>Add Image</span>
                </div>
              )}
              <input
                type="file"
                ref={screenshotInputRef}
                onChange={handleScreenshotFileSelect}
                accept="image/*"
                multiple
                style={{ display: 'none' }}
              />
            </div>
          </div>

          {/* Demo Video URL */}
          <div className="sp-field-group">
            <span className="sp-label">Demo Video URL (YouTube, Vimeo, Loom)</span>
            <input
              type="url"
              value={editDemoVideo}
              onChange={e => setEditDemoVideo(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... or https://loom.com/share/..."
              className="sp-input"
            />
          </div>

          {/* Social Links */}
          <div className="sp-field-group">
            <span className="sp-label">Social Links</span>
            <div className="ew-socials-grid">
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                <div style={{ position: 'absolute', left: 16, display: 'flex', alignItems: 'center', pointerEvents: 'none', color: 'var(--muted)' }}>
                  <SocialIcon platform="twitter" size={16} monochrome={true} />
                </div>
                <input
                  type="text"
                  placeholder="X / Twitter URL"
                  value={editSocials?.twitter || ''}
                  onChange={e => setEditSocials(s => ({ ...s, twitter: e.target.value }))}
                  className="sp-input"
                  style={{ paddingLeft: 44 }}
                />
              </div>

              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                <div style={{ position: 'absolute', left: 16, display: 'flex', alignItems: 'center', pointerEvents: 'none', color: 'var(--muted)' }}>
                  <SocialIcon platform="github" size={16} monochrome={true} />
                </div>
                <input
                  type="text"
                  placeholder="GitHub URL"
                  value={editSocials?.github || ''}
                  onChange={e => setEditSocials(s => ({ ...s, github: e.target.value }))}
                  className="sp-input"
                  style={{ paddingLeft: 44 }}
                />
              </div>

              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                <div style={{ position: 'absolute', left: 16, display: 'flex', alignItems: 'center', pointerEvents: 'none', color: 'var(--muted)' }}>
                  <SocialIcon platform="discord" size={16} monochrome={true} />
                </div>
                <input
                  type="text"
                  placeholder="Discord URL"
                  value={editSocials?.discord || ''}
                  onChange={e => setEditSocials(s => ({ ...s, discord: e.target.value }))}
                  className="sp-input"
                  style={{ paddingLeft: 44 }}
                />
              </div>

              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                <div style={{ position: 'absolute', left: 16, display: 'flex', alignItems: 'center', pointerEvents: 'none', color: 'var(--muted)' }}>
                  <SocialIcon platform="linkedin" size={16} monochrome={true} />
                </div>
                <input
                  type="text"
                  placeholder="LinkedIn URL"
                  value={editSocials?.linkedin || ''}
                  onChange={e => setEditSocials(s => ({ ...s, linkedin: e.target.value }))}
                  className="sp-input"
                  style={{ paddingLeft: 44 }}
                />
              </div>
            </div>
          </div>

          {/* Page Action Footer Bar */}
          <div style={{ display: 'flex', gap: 14, justifyContent: 'flex-end', alignItems: 'center', marginTop: 16, paddingTop: 20, borderTop: '1px solid var(--line)' }}>
            <button
              type="button"
              className="outline-button"
              onClick={() => navigate(`/website/${site.slug || site.id}`)}
              style={{ height: 48, padding: '0 24px', borderRadius: 9999, fontSize: 14, fontWeight: 500 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="dark-button"
              disabled={savingEdit || uploadingImage}
              style={{ height: 48, padding: '0 32px', borderRadius: 9999, fontSize: 14.5, fontWeight: 600 }}
            >
              {savingEdit ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Image Cropper Modal */}
      {cropModal.open && (
        <ImageCropModal
          file={cropModal.file}
          type={cropModal.target === 'logo' ? 'logo' : 'banner'}
          aspectRatio={cropModal.target === 'logo' ? 1 : 3 / 1}
          targetName={cropModal.target === 'logo' ? 'Website Logo' : 'Cover Art'}
          onCropComplete={handleCropComplete}
          onCancel={() => setCropModal({ open: false, file: null, target: 'cover' })}
          onClose={() => setCropModal({ open: false, file: null, target: 'cover' })}
        />
      )}

      {/* Unsaved Changes Confirmation Modal */}
      {showPromptModal && (
        <UnsavedChangesModal
          onConfirm={handleConfirmLeave}
          onCancel={handleCancelStay}
        />
      )}
    </div>
  );
}
