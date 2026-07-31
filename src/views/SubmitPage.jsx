'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Link } from '../compat/router';
import { Arrow, Spark, Check, Upload, Image as ImageIcon, ChevronDown, Zap, TrendUp, Globe, Shield } from '../components/Icons';

import { useStore } from '../store';
import * as api from '../api';
import ImageCropModal from '../components/ImageCropModal';
import CustomSelect from '../components/CustomSelect';
import UnsavedChangesModal from '../components/UnsavedChangesModal';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';

const PRICING_OPTIONS = [
  { value: 'free', label: 'Free' },
  { value: 'freemium', label: 'Freemium' },
  { value: 'paid', label: 'Paid' },
  { value: 'open-source', label: 'Open Source' },
  { value: 'contact', label: 'Contact for Pricing' },
];

export default function SubmitPage() {
  const { notify, requireVerification, user } = useStore();
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [pricing, setPricing] = useState('free');
  const [categoryId, setCategoryId] = useState('');
  const [categoriesList, setCategoriesList] = useState([]);
  const [tags, setTags] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  // Unsaved changes tracking
  const isDirty = Boolean(url.trim() || name.trim() || tagline.trim() || description.trim() || logoUrl || coverImageUrl || tags.trim());
  const { showPromptModal, confirmNavigation, handleConfirmLeave, handleCancelStay } = useUnsavedChanges(!submitted && isDirty);

  // File Cropper State
  const [cropModal, setCropModal] = useState({ open: false, file: null, target: 'cover' }); // target: 'cover' | 'logo'
  const logoInputRef = useRef(null);
  const coverInputRef = useRef(null);

  useEffect(() => {
    api.getCategories().then(cats => {
      setCategoriesList(cats || []);
      if (cats && cats.length > 0) {
        setCategoryId(cats[0].id);
      }
    }).catch(() => {});
  }, []);

  async function handleFetch() {
    if (!url.trim()) return;
    setFetching(true);
    setPreview(null);
    setError('');
    try {
      const meta = await api.fetchSiteMetadata(url.trim());
      const cleanDomain = meta.domain.replace(/^www\./, '');
      const defaultName = meta.name || meta.title || cleanDomain.split('.')[0].toUpperCase();
      const slug = cleanDomain.toLowerCase().replace(/[^a-z0-9]/g, '-');

      setName(defaultName);
      setTagline(meta.tagline || '');
      setDescription(meta.description || meta.tagline || '');
      setLogoUrl(meta.favicon || '');
      setCoverImageUrl(meta.ogImage || '');

      setPreview({
        name: defaultName,
        domain: meta.domain,
        slug,
        url: meta.url,
      });
      notify('Website metadata, logo, and cover art auto-detected!');
    } catch (err) {
      if (err.data?.isDuplicate || err.data?.error) {
        const msg = err.data.error || 'This website has already been submitted to the directory.';
        setError(msg);
        notify(msg, 'error');
        setFetching(false);
        return;
      }
      notify('Could not scrape metadata. Please fill out details manually.');
      let domain = url;
      try { domain = new URL(url.startsWith('http') ? url : 'https://' + url).hostname; } catch {}
      const cleanName = domain.replace('www.','').split('.')[0];
      const defaultName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
      
      setName(defaultName);
      setTagline(`${defaultName} is a web tool and digital product.`);
      setDescription(`${defaultName} is a web application and tool listed on Browsey.`);
      setLogoUrl(`https://www.google.com/s2/favicons?domain=${domain}&sz=256`);
      setCoverImageUrl(`https://s0.wp.com/mshots/v1/${encodeURIComponent(url.startsWith('http') ? url : 'https://' + url)}?w=1200&h=600`);

      setPreview({
        name: defaultName,
        domain,
        slug: cleanName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        url: url.startsWith('http') ? url : 'https://' + url,
      });
    } finally {
      setFetching(false);
    }
  }

  function handleLogoFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notify('Logo file must be 5MB or smaller.');
      return;
    }
    setCropModal({ open: true, file, target: 'logo' });
    if (logoInputRef.current) logoInputRef.current.value = '';
  }

  function handleCoverFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      notify('Cover image file must be 10MB or smaller.');
      return;
    }
    setCropModal({ open: true, file, target: 'cover' });
    if (coverInputRef.current) coverInputRef.current.value = '';
  }

  async function handleCropComplete(croppedFile) {
    const isLogo = cropModal.target === 'logo';
    setCropModal({ open: false, file: null, target: 'cover' });
    setUploadingImage(true);
    try {
      const uploadedUrl = await api.uploadImage(croppedFile, isLogo ? 'logos' : 'covers');
      if (isLogo) {
        setLogoUrl(uploadedUrl);
        notify('Website logo updated successfully!');
      } else {
        setCoverImageUrl(uploadedUrl);
        notify('Website cover art updated successfully!');
      }
    } catch (err) {
      notify('Failed to upload image: ' + err.message);
    } finally {
      setUploadingImage(false);
    }
  }

  async function performSubmit() {
    setSubmitting(true);
    try {
      const parsedTags = tags
        ? tags.split(',').map(t => t.trim()).filter(Boolean)
        : [];

      await api.createWebsite({
        slug: preview.slug + '-' + Math.floor(Math.random()*1000),
        name: name || preview.name,
        tagline: tagline || `Discover ${name || preview.name} on Browsey`,
        description: description || tagline || `A website submitted by ${user?.displayName || 'the community'}.`,
        url: preview.url,
        pricing: pricing || 'free',
        categoryId: categoryId || undefined,
        submittedBy: user?.id,
        status: 'published',
        favicon: logoUrl,
        coverImage: coverImageUrl,
        tags: parsedTags,
      });
      setSubmitted(true);
      notify('Website published successfully!');
    } catch (err) {
      setError(err.message || 'Failed to publish website');
      notify(err.message || 'Failed to publish website', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  function validateSubmitForm() {
    const errs = {};
    if (!url.trim()) errs.url = 'Website URL is mandatory';
    if (!name.trim()) errs.name = 'Website Name is mandatory';
    if (!tagline.trim()) errs.tagline = 'Short Tagline is mandatory';
    if (!categoryId) errs.categoryId = 'Category selection is mandatory';
    if (!description.trim()) errs.description = 'Detailed Description is mandatory';

    setValidationErrors(errs);
    if (Object.keys(errs).length > 0) {
      console.warn('[Browsey Validation] Mandatory fields missing in Submit Website form:', errs);
      return false;
    }
    return true;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!preview) {
      if (!url.trim()) {
        const msg = 'Please enter a website URL and click "Fetch Info" or fill out details.';
        setError(msg);
        notify(msg, 'error');
        setValidationErrors({ url: 'Website URL is mandatory' });
        console.warn('[Browsey Validation] Submission blocked: Website URL is missing.');
      }
      return;
    }

    if (!validateSubmitForm()) {
      const msg = 'Please fill up all mandatory fields (* Required) before submitting!';
      setError(msg);
      notify(msg, 'error');
      return;
    }
    setError('');

    const canProceed = requireVerification('publish a website', () => {
      performSubmit();
    });

    if (canProceed) {
      performSubmit();
    }
  }

  return (
    <div className="page-shell submit-page">
      <div className="page-header centered">
        <div><span className="section-kicker">CONTRIBUTE</span><h1>Submit a <em>website.</em></h1></div>
        <p>Know a great website the world should discover? Submit it and we'll add it to the directory.</p>
      </div>

      {!submitted ? (
        <div className="submit-form-card" style={{ background: '#050505', border: '1px solid #181818', borderRadius: 0, padding: '32px' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {error && (
              <div style={{ padding: '12px 16px', background: 'rgba(225, 29, 72, 0.08)', border: '1px solid rgba(225, 29, 72, 0.25)', borderRadius: 0, color: '#e11d48', fontSize: 13, fontWeight: 500, lineHeight: 1.5 }}>
                {error}
              </div>
            )}
            <div className="submit-url-bar" style={{ display: 'flex', gap: 10, alignItems: 'center', width: '100%' }}>
              <input
                type="text"
                value={url}
                onChange={e => { setUrl(e.target.value); if (validationErrors.url) setValidationErrors(prev => ({...prev, url: undefined})); }}
                placeholder="Paste website URL (e.g. https://linear.app)..."
                className="submit-url-input"
                style={{
                  height: 42,
                  borderRadius: 0,
                  background: '#080808',
                  border: validationErrors.url ? '1.5px solid #ef4444' : '1px solid #282828',
                  boxShadow: validationErrors.url ? '0 0 0 3px rgba(239, 68, 68, 0.15)' : 'none',
                  fontSize: 13.5
                }}
              />
              <button
                type="button"
                className="dark-button submit-fetch-btn"
                onClick={handleFetch}
                disabled={fetching || !url.trim()}
                style={{
                  height: 42,
                  padding: '0 18px',
                  borderRadius: 0,
                  fontSize: 13,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  flexShrink: 0
                }}
              >
                {fetching ? 'Fetching...' : 'Fetch Info'} {!fetching && <Arrow />}
              </button>
            </div>

            {preview && <>
              {/* Website Logo / Favicon */}
              <div className="sp-field-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                  <span className="sp-label" style={{ margin: 0 }}>Website Logo / Favicon</span>
                  <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>Max 5MB</span>
                </div>
                <div
                  className="ep-avatar-box-minimal"
                  onClick={() => logoInputRef.current?.click()}
                  style={{ width: 84, height: 84, borderRadius: 0, cursor: 'pointer', position: 'relative', overflow: 'hidden', border: '1px dashed #282828', background: '#0E0E0E' }}
                >
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt="Website Logo"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        let d = preview?.domain || url;
                        try { d = new URL(url.startsWith('http') ? url : 'https://' + url).hostname; } catch {}
                        const fb = `https://www.google.com/s2/favicons?domain=${d.replace(/^www\./, '')}&sz=256`;
                        if (e.target.src !== fb) {
                          e.target.src = fb;
                          setLogoUrl(fb);
                        }
                      }}
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0E0E0E', color: 'var(--muted)', fontWeight: 700, fontSize: 24 }}>
                      {(name || preview?.name || 'W').charAt(0)}
                    </div>
                  )}
                  <div className="ep-media-hover-overlay">
                    <span className="ep-hover-action-text">{uploadingImage ? 'Uploading...' : 'Change'}</span>
                    {logoUrl && (
                      <button
                        type="button"
                        className="ep-hover-remove-btn"
                        onClick={(e) => { e.stopPropagation(); setLogoUrl(''); }}
                        style={{ borderRadius: 0 }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                <input type="file" ref={logoInputRef} onChange={handleLogoFileSelect} accept="image/*" style={{ display: 'none' }} />
              </div>

              {/* Cover Art Image */}
              <div className="sp-field-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                  <span className="sp-label" style={{ margin: 0 }}>Cover Art Banner</span>
                  <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>3:1 Aspect Ratio (e.g. 1200x400)</span>
                </div>
                <div
                  className="ep-banner-box-minimal"
                  onClick={() => coverInputRef.current?.click()}
                  style={{
                    width: '100%',
                    aspectRatio: '3 / 1',
                    maxHeight: 200,
                    borderRadius: 0,
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                    border: '1px dashed #282828',
                    background: coverImageUrl ? `url(${coverImageUrl}) center/cover no-repeat` : '#0E0E0E',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {!coverImageUrl && (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: 'var(--muted)' }}>
                      <Upload size={20} />
                      <span style={{ fontSize: 12.5, fontWeight: 600 }}>Click to upload cover art image</span>
                    </div>
                  )}
                  {coverImageUrl && (
                    <div className="ep-media-hover-overlay">
                      <span className="ep-hover-action-text">{uploadingImage ? 'Uploading...' : 'Change Cover'}</span>
                      <button
                        type="button"
                        className="ep-hover-remove-btn"
                        onClick={(e) => { e.stopPropagation(); setCoverImageUrl(''); }}
                        style={{ borderRadius: 0 }}
                      >
                        Remove Cover
                      </button>
                    </div>
                  )}
                </div>
                <input type="file" ref={coverInputRef} onChange={handleCoverFileSelect} accept="image/*" style={{ display: 'none' }} />
              </div>

              {/* Website Name */}
              <div className="sp-field-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="sp-label">Website Name <span style={{ color: '#ef4444' }}>*</span></span>
                  {validationErrors.name && <span style={{ color: '#ef4444', fontSize: 11.5, fontWeight: 500 }}>Required</span>}
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={e => { setName(e.target.value); if (validationErrors.name) setValidationErrors(prev => ({...prev, name: undefined})); }}
                  placeholder="e.g. Linear"
                  className="sp-input"
                  style={{ background: '#0E0E0E', borderRadius: 0 }}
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
                  value={tagline}
                  onChange={e => { setTagline(e.target.value); if (validationErrors.tagline) setValidationErrors(prev => ({...prev, tagline: undefined})); }}
                  placeholder="e.g. Purpose-built tool for modern software development"
                  className="sp-input"
                  style={{ background: '#0E0E0E', borderRadius: 0 }}
                />
              </div>

              {/* Category */}
              <div className="sp-field-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="sp-label">Category <span style={{ color: '#ef4444' }}>*</span></span>
                  {validationErrors.categoryId && <span style={{ color: '#ef4444', fontSize: 11.5, fontWeight: 500 }}>Required</span>}
                </div>
                <CustomSelect
                  value={categoryId}
                  onChange={val => { setCategoryId(val); if (validationErrors.categoryId) setValidationErrors(prev => ({...prev, categoryId: undefined})); }}
                  options={categoriesList.map(c => ({ value: c.id, label: c.name }))}
                  placeholder="Select Category"
                />
              </div>

              {/* Detailed Description */}
              <div className="sp-field-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="sp-label">Detailed Description <span style={{ color: '#ef4444' }}>*</span></span>
                  {validationErrors.description && <span style={{ color: '#ef4444', fontSize: 11.5, fontWeight: 500 }}>Required</span>}
                </div>
                <textarea
                  placeholder="Comprehensive overview of what this website does, its key features, workflow, and capabilities..."
                  rows={5}
                  value={description}
                  onChange={e => { setDescription(e.target.value); if (validationErrors.description) setValidationErrors(prev => ({...prev, description: undefined})); }}
                  className="sp-textarea"
                  style={{ background: '#0E0E0E', borderRadius: 0 }}
                />
              </div>

              {/* Pricing Tier */}
              <div className="sp-field-group">
                <span className="sp-label">Pricing Model</span>
                <CustomSelect
                  value={pricing}
                  onChange={val => setPricing(val)}
                  options={PRICING_OPTIONS}
                  placeholder="Select pricing model"
                />
              </div>

              {/* Tags Input (Separated by Commas, Max 5) */}
              <div className="sp-field-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span className="sp-label" style={{ margin: 0 }}>SEO Tags</span>
                  <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>Separated by commas (Max 5 tags)</span>
                </div>
                <input
                  type="text"
                  value={tags}
                  onChange={e => setTags(e.target.value)}
                  placeholder="e.g. ai, productivity, developer-tools, design"
                  className="sp-input"
                  style={{ background: '#0E0E0E', borderRadius: 0 }}
                />
                {tags.trim() && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    {tags.split(',').map(t => t.trim().toLowerCase().replace(/^#/, '')).filter(Boolean).slice(0, 5).map((tag, idx) => (
                      <span key={idx} style={{ fontSize: 11.5, padding: '3px 10px', borderRadius: 0, background: '#0E0E0E', border: '1px solid #282828', color: 'var(--ink)', fontWeight: 500 }}>
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Ownership Verification Notice */}
              <div className="submit-verify-notice" style={{ background: '#0E0E0E', border: '1px solid #282828', borderRadius: 0, padding: 18 }}>
                <div style={{
                  width: 28,
                  height: 28,
                  borderRadius: 0,
                  background: 'rgba(255, 255, 255, 0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: 'var(--ink)'
                }}>
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M8 1.5l5 2.5v4.5c0 3.5-2.5 6-5 7-2.5-1-5-3.5-5-7V4l5-2.5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/><path d="M6 8l1.5 1.5L10.5 6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', display: 'block', marginBottom: 2 }}>
                    Need more edits or customization later?
                  </strong>
                  <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: 0, lineHeight: 1.45 }}>
                    Anyone can list a website on Browsey. To unlock full editing permissions, custom screenshots, and official management of your website profile page, you can verify domain ownership after submission.
                  </p>
                </div>
              </div>

              <button type="submit" className="dark-button full" disabled={submitting || uploadingImage} style={{ height: 48, borderRadius: 0, fontSize: 14.5, fontWeight: 600, marginTop: 4 }}>
                {submitting ? 'Publishing...' : 'Publish Website'}
              </button>
            </>}
          </form>
        </div>
      ) : (
        <div className="submit-success" style={{ background: '#050505', border: '1px solid #181818', padding: 48, textAlign: 'center', borderRadius: 0 }}>
          <div className="success-icon" style={{ borderRadius: 0 }}><Check size={32}/></div>
          <h2>Website Published!</h2>
          <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Your website is now live in the Browsey directory.</p>
          <Link to="/explore" className="outline-button" style={{ borderRadius: 0 }}>Continue exploring <Arrow /></Link>
        </div>
      )}

      {/* Useful Perks Grid Section (2x2 Tetris Layout, SVG Icons, Hover Float) */}
      <div className="submit-perks-grid" style={{ marginTop: 36, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
        {[
          {
            icon: <Zap size={16} style={{ color: 'var(--ink)' }} />,
            title: 'Instant Auto-Fill',
            desc: 'Auto-detects title, tagline, description, favicon, and cover art directly from URL meta tags.'
          },
          {
            icon: <TrendUp size={16} style={{ color: 'var(--ink)' }} />,
            title: 'Targeted Discovery',
            desc: 'Showcase your web tool directly to thousands of active designers, developers, and creators.'
          },
          {
            icon: <Globe size={16} style={{ color: 'var(--ink)' }} />,
            title: 'SEO Backlink',
            desc: 'Gain high-authority directory visibility and clean backlinks to boost your website domain.'
          },
          {
            icon: <Shield size={16} style={{ color: 'var(--ink)' }} />,
            title: 'Ownership Verification',
            desc: 'Verify domain ownership anytime via DNS TXT or meta tag to edit and manage your listing.'
          }
        ].map((perk, i) => (
          <div key={i} className="submit-perk-card">
            <div style={{
              width: 32,
              height: 32,
              borderRadius: 0,
              background: '#0E0E0E',
              border: '1px solid #282828',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10
            }}>
              {perk.icon}
            </div>
            <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>{perk.title}</h4>
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.45 }}>{perk.desc}</p>
          </div>
        ))}
      </div>

      {/* Frequently Asked Questions Section */}
      <div style={{ marginTop: 24, background: '#050505', border: '1px solid #181818', padding: '24px 28px', borderRadius: 0 }}>
        <h3 style={{ fontFamily: 'var(--serif)', fontSize: 21, fontWeight: 400, color: 'var(--ink)', margin: '0 0 14px' }}>
          Frequently asked <em>questions.</em>
        </h3>
        <div className="submit-faq-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', margin: '0 0 4px' }}>Is listing a website free?</h4>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0, lineHeight: 1.45 }}>Yes, listing your website or web tool on Browsey is 100% free for all creators and developers.</p>
          </div>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', margin: '0 0 4px' }}>Can I edit my listing later?</h4>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0, lineHeight: 1.45 }}>Yes! After submitting, click "Verify Ownership" on your website page to claim ownership and edit anytime.</p>
          </div>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', margin: '0 0 4px' }}>What metadata is auto-detected?</h4>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0, lineHeight: 1.45 }}>Our auto-scraper extracts OpenGraph title, meta description, high-res favicon, and cover art image automatically.</p>
          </div>
        </div>
      </div>

      {/* Image Crop Modal for Custom Cover & Logo Uploads */}
      {cropModal.open && (
        <ImageCropModal
          file={cropModal.file}
          type={cropModal.target === 'logo' ? 'avatar' : 'cover'}
          onCropComplete={handleCropComplete}
          onCancel={() => setCropModal({ open: false, file: null, target: 'cover' })}
        />
      )}

      {/* Unsaved Changes Confirmation Modal */}
      <UnsavedChangesModal
        open={showPromptModal}
        onConfirmLeave={handleConfirmLeave}
        onCancelStay={handleCancelStay}
        title="Unsaved Website Submission"
        message="You have entered info for submitting a website. If you leave or close the page, your changes won't be saved."
      />
    </div>
  );
}
